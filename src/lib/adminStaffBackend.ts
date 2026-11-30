import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
  type UpdateData,
} from 'firebase/firestore';
import { db, firebaseConfig } from './firebase';
import {
  DEFAULT_MAIN_ADMIN_ACCEPTED_IDS,
  DEFAULT_MAIN_ADMIN_ID,
  DEFAULT_MAIN_ADMIN_PASSWORD_HASH,
  hashPassword,
  verifyPassword,
} from './passwordHash';
import {
  FULL_ADMIN_PERMISSIONS,
  normalizePermissions,
  type AdminRole,
  type AdminSession,
  type StaffPermissions,
} from './adminPermissions';

export interface StaffAccountRecord {
  id: string;
  employeeId: string;
  fullName: string;
  designation: string;
  permissions: StaffPermissions;
  isActive: boolean;
  loginCount: number;
  logoutCount: number;
  changeCount: number;
  lastLoginAtMs: number;
  lastLogoutAtMs: number;
  lastSeenAtMs: number;
  isOnline: boolean;
  currentSessionId: string;
  sessionRevokedAtMs: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AdminStaffSessionRecord {
  id: string;
  accountId: string;
  loginId: string;
  staffName: string;
  designation: string;
  role: AdminRole;
  loginAtMs: number;
  lastSeenAtMs: number;
  logoutAtMs: number;
  status: 'active' | 'logged_out' | 'revoked';
}

export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'TOGGLE'
  | 'SETTINGS'
  | 'RESET';

export interface AdminAuditLogRecord {
  id: string;
  sessionId: string;
  actorAccountId: string;
  actorLoginId: string;
  actorName: string;
  actorRole: AdminRole;
  action: AuditAction;
  section: string;
  targetTitle: string;
  details: string;
  timestampMs: number;
}

export const ADMIN_SESSION_STORAGE_KEY = 'ldr_admin_session_v2';
const LEGACY_ADMIN_SESSION_KEY = 'ldr_admin_auth';

export function saveAdminSessionLocally(session: AdminSession): void {
  try {
    sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(session));
    sessionStorage.removeItem(LEGACY_ADMIN_SESSION_KEY);
  } catch {
    // Ignore storage unavailability
  }
}

export function loadAdminSessionLocally(): AdminSession | null {
  try {
    const raw = sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AdminSession>;
    if (
      !parsed ||
      typeof parsed.sessionId !== 'string' ||
      (parsed.role !== 'main_admin' && parsed.role !== 'staff') ||
      typeof parsed.accountId !== 'string' ||
      typeof parsed.loginId !== 'string'
    ) {
      return null;
    }
    return {
      sessionId: parsed.sessionId,
      role: parsed.role,
      accountId: parsed.accountId,
      loginId: parsed.loginId,
      displayName: String(parsed.displayName || parsed.loginId),
      designation: String(parsed.designation || (parsed.role === 'main_admin' ? 'Main Admin' : 'Staff')),
      permissions:
        parsed.role === 'main_admin'
          ? { ...FULL_ADMIN_PERMISSIONS }
          : normalizePermissions(parsed.permissions),
      loginAtMs: typeof parsed.loginAtMs === 'number' ? parsed.loginAtMs : Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearAdminSessionLocally(): void {
  try {
    sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
    sessionStorage.removeItem(LEGACY_ADMIN_SESSION_KEY);
  } catch {
    // Ignore
  }
}

function createAdminSessionId(): string {
  return `adm_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/* ─── Main Admin Credentials & Auth ─── */

export async function getMainAdminConfigStatus(): Promise<{
  isCustomized: boolean;
  configuredId: string;
}> {
  try {
    const snap = await getDoc(doc(db, 'adminSettings', 'mainAdminSecurity'));
    if (snap.exists()) {
      const data = snap.data();
      return {
        isCustomized: true,
        configuredId: String(data.mainAdminId || DEFAULT_MAIN_ADMIN_ID),
      };
    }
  } catch {
    // Fall back to default
  }
  return {
    isCustomized: false,
    configuredId: DEFAULT_MAIN_ADMIN_ID,
  };
}

export async function authenticateMainAdmin(
  loginIdInput: string,
  passwordInput: string,
): Promise<AdminSession> {
  const cleanId = loginIdInput.trim().toLowerCase();
  if (!cleanId) {
    throw new Error('Please enter the Main Admin ID.');
  }
  if (!passwordInput) {
    throw new Error('Please enter the Main Admin password.');
  }

  let storedId: string | null = null;
  let storedHash: string | null = null;

  try {
    const snap = await getDoc(doc(db, 'adminSettings', 'mainAdminSecurity'));
    if (snap.exists()) {
      const data = snap.data();
      storedId = String(data.mainAdminId ?? '').trim().toLowerCase() || DEFAULT_MAIN_ADMIN_ID;
      storedHash = String(data.passwordHash ?? '');
    }
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code ?? '')
        : '';
    // Allow fallback to default only if Firestore rules are not published yet so Main Admin can unlock & copy rules
    if (code !== 'permission-denied' && code !== 'firestore/permission-denied') {
      throw new Error('Unable to verify Main Admin credentials (database unreachable). Check your internet connection.');
    }
  }

  const idMatches = storedId
    ? cleanId === storedId
    : DEFAULT_MAIN_ADMIN_ACCEPTED_IDS.includes(cleanId);

  const hashToCheck = storedHash || DEFAULT_MAIN_ADMIN_PASSWORD_HASH;
  const passwordMatches = verifyPassword(passwordInput, hashToCheck);

  if (!idMatches || !passwordMatches) {
    throw new Error('Invalid Main Admin ID or Password. Please verify and try again.');
  }

  const nowMs = Date.now();
  const session: AdminSession = {
    sessionId: createAdminSessionId(),
    role: 'main_admin',
    accountId: 'main_admin',
    loginId: storedId || cleanId,
    displayName: 'Main Admin (Owner)',
    designation: 'Full Authority Administrator',
    permissions: { ...FULL_ADMIN_PERMISSIONS },
    loginAtMs: nowMs,
  };

  // Best-effort session & login audit log (non-blocking if Firestore rules aren't active yet)
  try {
    await setDoc(doc(db, 'adminStaffSessions', session.sessionId), {
      accountId: session.accountId,
      loginId: session.loginId,
      staffName: session.displayName,
      designation: session.designation,
      role: session.role,
      loginAtMs: nowMs,
      lastSeenAtMs: nowMs,
      logoutAtMs: 0,
      status: 'active',
      createdAt: serverTimestamp(),
    });
    await logAdminAuditAction(session, {
      action: 'LOGIN',
      section: 'Admin Security',
      targetTitle: 'Main Admin Session',
      details: `Main Admin signed in using ID "${session.loginId}".`,
    });
  } catch {
    // Allow Main Admin to enter and view Firestore Rules helper even before rules are published
  }

  saveAdminSessionLocally(session);
  return session;
}

export async function updateMainAdminCredentials(input: {
  session: AdminSession;
  currentPassword: string;
  newMainAdminId: string;
  newPassword: string;
}): Promise<AdminSession> {
  if (input.session.role !== 'main_admin') {
    throw new Error('Only the Main Admin can update Main Admin credentials.');
  }
  const cleanNewId = input.newMainAdminId.trim().toLowerCase();
  if (cleanNewId.length < 3) {
    throw new Error('Main Admin ID must be at least 3 characters.');
  }
  if (/\s/.test(cleanNewId)) {
    throw new Error('Main Admin ID cannot contain spaces.');
  }
  if (input.newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }

  const snap = await getDoc(doc(db, 'adminSettings', 'mainAdminSecurity'));
  const currentHash = snap.exists()
    ? String(snap.data().passwordHash || DEFAULT_MAIN_ADMIN_PASSWORD_HASH)
    : DEFAULT_MAIN_ADMIN_PASSWORD_HASH;

  if (!verifyPassword(input.currentPassword, currentHash)) {
    throw new Error('Current Main Admin password is incorrect.');
  }

  const nextHash = hashPassword(input.newPassword);
  await setDoc(doc(db, 'adminSettings', 'mainAdminSecurity'), {
    mainAdminId: cleanNewId,
    passwordHash: nextHash,
    updatedAtMs: Date.now(),
    updatedAt: serverTimestamp(),
  });

  const nextSession: AdminSession = {
    ...input.session,
    loginId: cleanNewId,
  };
  saveAdminSessionLocally(nextSession);

  await logAdminAuditAction(nextSession, {
    action: 'SETTINGS',
    section: 'Main Admin Security',
    targetTitle: cleanNewId,
    details: `Updated Main Admin login ID to "${cleanNewId}" and rotated password.`,
  });

  return nextSession;
}

/* ─── Staff / Employee Admin Auth & Account Management ─── */

export async function authenticateStaffEmployee(
  employeeIdInput: string,
  passwordInput: string,
): Promise<AdminSession> {
  const cleanId = employeeIdInput.trim().toLowerCase();
  if (!cleanId) {
    throw new Error('Please enter your Employee ID.');
  }
  if (!passwordInput) {
    throw new Error('Please enter your Employee Password.');
  }

  const q = query(collection(db, 'adminStaffAccounts'), where('employeeId', '==', cleanId));
  const snap = await getDocs(q);
  if (snap.empty) {
    throw new Error('Invalid Employee ID or Password.');
  }

  const accountDoc = snap.docs[0];
  const data = accountDoc.data();
  const storedHash = String(data.passwordHash ?? '');
  if (!verifyPassword(passwordInput, storedHash)) {
    throw new Error('Invalid Employee ID or Password.');
  }

  if (data.isActive === false) {
    throw new Error('This Employee ID is currently disabled by the Main Admin.');
  }

  const nowMs = Date.now();
  const permissions = normalizePermissions(data.permissions as Record<string, unknown>);
  const session: AdminSession = {
    sessionId: createAdminSessionId(),
    role: 'staff',
    accountId: accountDoc.id,
    loginId: cleanId,
    displayName: String(data.fullName || cleanId),
    designation: String(data.designation || 'Staff Coordinator'),
    permissions,
    loginAtMs: nowMs,
  };

  await Promise.all([
    updateDoc(doc(db, 'adminStaffAccounts', accountDoc.id), {
      loginCount: increment(1),
      lastLoginAtMs: nowMs,
      lastSeenAtMs: nowMs,
      isOnline: true,
      currentSessionId: session.sessionId,
      updatedAtMs: nowMs,
      updatedAt: serverTimestamp(),
    }),
    setDoc(doc(db, 'adminStaffSessions', session.sessionId), {
      accountId: session.accountId,
      loginId: session.loginId,
      staffName: session.displayName,
      designation: session.designation,
      role: 'staff',
      loginAtMs: nowMs,
      lastSeenAtMs: nowMs,
      logoutAtMs: 0,
      status: 'active',
      createdAt: serverTimestamp(),
    }),
  ]);

  await logAdminAuditAction(session, {
    action: 'LOGIN',
    section: 'Staff Portal',
    targetTitle: `${session.displayName} (${session.loginId})`,
    details: 'Employee signed in to Admin Panel.',
  });

  saveAdminSessionLocally(session);
  return session;
}

export async function recordAdminLogout(session: AdminSession): Promise<void> {
  const nowMs = Date.now();
  try {
    const tasks: Promise<unknown>[] = [
      setDoc(
        doc(db, 'adminStaffSessions', session.sessionId),
        {
          logoutAtMs: nowMs,
          lastSeenAtMs: nowMs,
          status: 'logged_out',
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      ),
      logAdminAuditAction(session, {
        action: 'LOGOUT',
        section: session.role === 'main_admin' ? 'Admin Security' : 'Staff Portal',
        targetTitle: `${session.displayName} (${session.loginId})`,
        details: 'Signed out cleanly.',
      }),
    ];

    if (session.role === 'staff') {
      tasks.push(
        updateDoc(doc(db, 'adminStaffAccounts', session.accountId), {
          logoutCount: increment(1),
          lastLogoutAtMs: nowMs,
          isOnline: false,
          updatedAtMs: nowMs,
          updatedAt: serverTimestamp(),
        }),
      );
    }

    await Promise.all(tasks);
  } catch {
    // Always complete local logout
  } finally {
    clearAdminSessionLocally();
  }
}

async function markStaffSessionClosed(
  session: AdminSession,
  status: 'logged_out' | 'revoked',
  nowMs: number,
): Promise<void> {
  try {
    await setDoc(
      doc(db, 'adminStaffSessions', session.sessionId),
      {
        accountId: session.accountId,
        loginId: session.loginId,
        staffName: session.displayName,
        designation: session.designation,
        role: session.role,
        loginAtMs: session.loginAtMs,
        logoutAtMs: nowMs,
        lastSeenAtMs: nowMs,
        status,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch {
    // Ignore transient errors
  }
}

export async function heartbeatAndVerifySession(session: AdminSession): Promise<{
  valid: boolean;
  reason?: string;
  updatedSession?: AdminSession;
}> {
  const nowMs = Date.now();

  if (session.role === 'staff') {
    try {
      const snap = await getDoc(doc(db, 'adminStaffAccounts', session.accountId));
      if (!snap.exists()) {
        await markStaffSessionClosed(session, 'revoked', nowMs);
        return { valid: false, reason: 'Your employee account was removed by the Main Admin.' };
      }
      const data = snap.data();
      if (data.isActive === false) {
        await markStaffSessionClosed(session, 'revoked', nowMs);
        return { valid: false, reason: 'Your employee account was disabled by the Main Admin.' };
      }
      const revokedAt = typeof data.sessionRevokedAtMs === 'number' ? data.sessionRevokedAtMs : 0;
      if (revokedAt > session.loginAtMs) {
        await markStaffSessionClosed(session, 'revoked', nowMs);
        return { valid: false, reason: 'Your session was signed out by the Main Admin.' };
      }

      const nextPermissions = normalizePermissions(data.permissions as Record<string, unknown>);
      const nextDisplayName = String(data.fullName || session.loginId);
      const nextDesignation = String(data.designation || 'Staff Coordinator');

      const updatedSession: AdminSession = {
        ...session,
        displayName: nextDisplayName,
        designation: nextDesignation,
        permissions: nextPermissions,
      };
      saveAdminSessionLocally(updatedSession);

      await Promise.all([
        setDoc(
          doc(db, 'adminStaffSessions', session.sessionId),
          {
            accountId: session.accountId,
            loginId: session.loginId,
            staffName: nextDisplayName,
            designation: nextDesignation,
            role: session.role,
            loginAtMs: session.loginAtMs,
            lastSeenAtMs: nowMs,
            logoutAtMs: 0,
            status: 'active',
          },
          { merge: true },
        ).catch(() => {}),
        updateDoc(doc(db, 'adminStaffAccounts', session.accountId), {
          isOnline: true,
          currentSessionId: session.sessionId,
          lastSeenAtMs: nowMs,
          updatedAtMs: nowMs,
        }).catch(() => {}),
      ]);

      return { valid: true, updatedSession };
    } catch {
      return { valid: true };
    }
  }

  try {
    await setDoc(
      doc(db, 'adminStaffSessions', session.sessionId),
      {
        accountId: session.accountId,
        loginId: session.loginId,
        staffName: session.displayName,
        designation: session.designation,
        role: session.role,
        loginAtMs: session.loginAtMs,
        lastSeenAtMs: nowMs,
        logoutAtMs: 0,
        status: 'active',
      },
      { merge: true },
    );
  } catch {
    // Ignore transient heartbeat write failures
  }

  return { valid: true };
}

export function subscribeToStaffAccountStatus(
  session: AdminSession,
  onStatus: (res: { valid: boolean; reason?: string; updatedSession?: AdminSession }) => void,
): () => void {
  if (session.role !== 'staff') return () => {};
  return onSnapshot(
    doc(db, 'adminStaffAccounts', session.accountId),
    (snap) => {
      const nowMs = Date.now();
      if (!snap.exists()) {
        void markStaffSessionClosed(session, 'revoked', nowMs);
        onStatus({ valid: false, reason: 'Your employee account was removed by the Main Admin.' });
        return;
      }
      const data = snap.data();
      if (data.isActive === false) {
        void markStaffSessionClosed(session, 'revoked', nowMs);
        onStatus({ valid: false, reason: 'Your employee account was disabled by the Main Admin.' });
        return;
      }
      const revokedAt = typeof data.sessionRevokedAtMs === 'number' ? data.sessionRevokedAtMs : 0;
      if (revokedAt > session.loginAtMs) {
        void markStaffSessionClosed(session, 'revoked', nowMs);
        onStatus({ valid: false, reason: 'Your session was signed out by the Main Admin.' });
        return;
      }

      const nextPermissions = normalizePermissions(data.permissions as Record<string, unknown>);
      const nextDisplayName = String(data.fullName || session.loginId);
      const nextDesignation = String(data.designation || 'Staff Coordinator');
      const updatedSession: AdminSession = {
        ...session,
        displayName: nextDisplayName,
        designation: nextDesignation,
        permissions: nextPermissions,
      };
      onStatus({ valid: true, updatedSession });
    },
    () => {
      // Ignore transient listener errors; heartbeat polling handles recovery
    },
  );
}

export function sendUnloadLogoutBeacon(session: AdminSession): void {
  if (typeof fetch !== 'function') return;
  const nowMs = Date.now();
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;

  try {
    void fetch(
      `${baseUrl}/adminStaffSessions/${encodeURIComponent(session.sessionId)}?updateMask.fieldPaths=logoutAtMs&updateMask.fieldPaths=lastSeenAtMs&updateMask.fieldPaths=status`,
      {
        method: 'PATCH',
        keepalive: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: {
            logoutAtMs: { integerValue: String(nowMs) },
            lastSeenAtMs: { integerValue: String(nowMs) },
            status: { stringValue: 'logged_out' },
          },
        }),
      },
    );

    if (session.role === 'staff') {
      void fetch(
        `${baseUrl}/adminStaffAccounts/${encodeURIComponent(session.accountId)}?updateMask.fieldPaths=lastLogoutAtMs&updateMask.fieldPaths=isOnline`,
        {
          method: 'PATCH',
          keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fields: {
              lastLogoutAtMs: { integerValue: String(nowMs) },
              isOnline: { booleanValue: false },
            },
          }),
        },
      );
    }
  } catch {
    // Best-effort beacon
  }
}

/* ─── Audit Logging ─── */

export async function logAdminAuditAction(
  session: AdminSession | null,
  input: {
    action: AuditAction;
    section: string;
    targetTitle: string;
    details: string;
  },
): Promise<void> {
  if (!session) return;
  const nowMs = Date.now();
  try {
    const tasks: Promise<unknown>[] = [
      addDoc(collection(db, 'adminAuditLogs'), {
        sessionId: session.sessionId,
        actorAccountId: session.accountId,
        actorLoginId: session.loginId,
        actorName: session.displayName,
        actorRole: session.role,
        action: input.action,
        section: input.section,
        targetTitle: input.targetTitle,
        details: input.details,
        timestampMs: nowMs,
        createdAt: serverTimestamp(),
      }),
    ];

    if (session.role === 'staff' && input.action !== 'LOGIN' && input.action !== 'LOGOUT') {
      tasks.push(
        updateDoc(doc(db, 'adminStaffAccounts', session.accountId), {
          changeCount: increment(1),
          updatedAtMs: nowMs,
        }),
      );
    }

    await Promise.all(tasks);
  } catch {
    // Never fail main mutation if audit log write hits quota/rules
  }
}

/* ─── Main Admin Staff Account CRUD ─── */

export async function fetchStaffAccounts(): Promise<StaffAccountRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'adminStaffAccounts'));
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          employeeId: String(data.employeeId ?? ''),
          fullName: String(data.fullName ?? ''),
          designation: String(data.designation ?? ''),
          permissions: normalizePermissions(data.permissions as Record<string, unknown>),
          isActive: data.isActive !== false,
          loginCount: Number(data.loginCount) || 0,
          logoutCount: Number(data.logoutCount) || 0,
          changeCount: Number(data.changeCount) || 0,
          lastLoginAtMs: Number(data.lastLoginAtMs) || 0,
          lastLogoutAtMs: Number(data.lastLogoutAtMs) || 0,
          lastSeenAtMs: Number(data.lastSeenAtMs) || 0,
          isOnline: Boolean(data.isOnline),
          currentSessionId: String(data.currentSessionId ?? ''),
          sessionRevokedAtMs: Number(data.sessionRevokedAtMs) || 0,
          createdAtMs: Number(data.createdAtMs) || 0,
          updatedAtMs: Number(data.updatedAtMs) || 0,
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch {
    return [];
  }
}

export async function createStaffAccount(
  mainAdminSession: AdminSession,
  input: {
    employeeId: string;
    fullName: string;
    designation: string;
    password: string;
    permissions: StaffPermissions;
    isActive: boolean;
  },
): Promise<string> {
  if (mainAdminSession.role !== 'main_admin') {
    throw new Error('Only Main Admin can create staff employee accounts.');
  }
  const cleanId = input.employeeId.trim().toLowerCase();
  if (cleanId.length < 3) {
    throw new Error('Employee ID must be at least 3 characters.');
  }
  if (/\s/.test(cleanId)) {
    throw new Error('Employee ID cannot contain spaces (use letters, numbers, dots, or hyphens).');
  }
  if (DEFAULT_MAIN_ADMIN_ACCEPTED_IDS.includes(cleanId)) {
    throw new Error(`Employee ID "${cleanId}" is reserved for Main Admin.`);
  }
  if (!input.fullName.trim()) {
    throw new Error('Please enter the employee full name.');
  }
  if (input.password.length < 6) {
    throw new Error('Employee password must be at least 6 characters.');
  }

  const existing = await getDocs(
    query(collection(db, 'adminStaffAccounts'), where('employeeId', '==', cleanId)),
  );
  if (!existing.empty) {
    throw new Error(`Employee ID "${cleanId}" already exists. Choose a unique ID.`);
  }

  const nowMs = Date.now();
  const docRef = await addDoc(collection(db, 'adminStaffAccounts'), {
    employeeId: cleanId,
    fullName: input.fullName.trim(),
    designation: input.designation.trim() || 'Staff Coordinator',
    passwordHash: hashPassword(input.password),
    permissions: input.permissions,
    isActive: input.isActive,
    loginCount: 0,
    logoutCount: 0,
    changeCount: 0,
    lastLoginAtMs: 0,
    lastLogoutAtMs: 0,
    lastSeenAtMs: 0,
    isOnline: false,
    currentSessionId: '',
    sessionRevokedAtMs: 0,
    createdAtMs: nowMs,
    updatedAtMs: nowMs,
    createdAt: serverTimestamp(),
  });

  await logAdminAuditAction(mainAdminSession, {
    action: 'CREATE',
    section: 'Staff & Permissions',
    targetTitle: `${input.fullName.trim()} (${cleanId})`,
    details: `Created employee account "${cleanId}" (${input.designation.trim() || 'Staff'}).`,
  });

  return docRef.id;
}

export async function updateStaffAccount(
  mainAdminSession: AdminSession,
  accountId: string,
  input: {
    fullName?: string;
    designation?: string;
    permissions?: StaffPermissions;
    isActive?: boolean;
    newPassword?: string;
    revokeSession?: boolean;
  },
  targetLabel = accountId,
): Promise<void> {
  if (mainAdminSession.role !== 'main_admin') {
    throw new Error('Only Main Admin can modify staff employee accounts.');
  }

  const nowMs = Date.now();
  const patch: UpdateData<DocumentData> = {
    updatedAtMs: nowMs,
    updatedAt: serverTimestamp(),
  };

  if (typeof input.fullName === 'string') {
    if (!input.fullName.trim()) {
      throw new Error('Employee full name cannot be blank.');
    }
    patch.fullName = input.fullName.trim();
  }
  if (typeof input.designation === 'string') patch.designation = input.designation.trim();
  if (input.permissions) patch.permissions = input.permissions;
  if (typeof input.isActive === 'boolean') {
    patch.isActive = input.isActive;
    if (!input.isActive) {
      patch.isOnline = false;
      patch.sessionRevokedAtMs = nowMs;
      patch.lastLogoutAtMs = nowMs;
    }
  }
  if (input.newPassword && input.newPassword.length > 0) {
    if (input.newPassword.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    patch.passwordHash = hashPassword(input.newPassword);
  }
  if (input.revokeSession) {
    patch.sessionRevokedAtMs = nowMs;
    patch.isOnline = false;
    patch.lastLogoutAtMs = nowMs;
  }

  await updateDoc(doc(db, 'adminStaffAccounts', accountId), patch);

  if (input.revokeSession || input.isActive === false) {
    try {
      const activeSessSnap = await getDocs(
        query(collection(db, 'adminStaffSessions'), where('accountId', '==', accountId)),
      );
      const batch = writeBatch(db);
      let hasUpdates = false;
      activeSessSnap.docs.forEach((d) => {
        if (d.data().status === 'active') {
          batch.update(d.ref, {
            status: 'revoked',
            logoutAtMs: nowMs,
            lastSeenAtMs: nowMs,
            updatedAt: serverTimestamp(),
          });
          hasUpdates = true;
        }
      });
      if (hasUpdates) {
        await batch.commit();
      }
    } catch {
      // Best effort session status closure
    }
  }

  await logAdminAuditAction(mainAdminSession, {
    action: 'UPDATE',
    section: 'Staff & Permissions',
    targetTitle: targetLabel,
    details: [
      input.permissions ? 'Updated permissions' : '',
      typeof input.isActive === 'boolean'
        ? input.isActive
          ? 'Enabled account'
          : 'Disabled account'
        : '',
      input.newPassword ? 'Reset password' : '',
      input.revokeSession ? 'Revoked active session' : '',
    ]
      .filter(Boolean)
      .join(', ') || 'Updated employee details',
  });
}

export async function deleteStaffAccount(
  mainAdminSession: AdminSession,
  accountId: string,
  targetLabel = accountId,
): Promise<void> {
  if (mainAdminSession.role !== 'main_admin') {
    throw new Error('Only Main Admin can delete staff employee accounts.');
  }
  await deleteDoc(doc(db, 'adminStaffAccounts', accountId));
  await logAdminAuditAction(mainAdminSession, {
    action: 'DELETE',
    section: 'Staff & Permissions',
    targetTitle: targetLabel,
    details: `Deleted staff employee account "${targetLabel}".`,
  });
}

/* ─── Staff Sessions & Audit Log Readers (Main Admin Only) ─── */

export async function fetchAdminStaffSessions(): Promise<AdminStaffSessionRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'adminStaffSessions'));
    return snap.docs
      .map((d) => {
        const data = d.data();
        const rawStatus = String(data.status ?? 'active');
        const status: AdminStaffSessionRecord['status'] =
          rawStatus === 'logged_out' || rawStatus === 'revoked' ? rawStatus : 'active';
        return {
          id: d.id,
          accountId: String(data.accountId ?? ''),
          loginId: String(data.loginId ?? ''),
          staffName: String(data.staffName ?? ''),
          designation: String(data.designation ?? ''),
          role: (data.role === 'main_admin' ? 'main_admin' : 'staff') as AdminRole,
          loginAtMs: Number(data.loginAtMs) || 0,
          lastSeenAtMs: Number(data.lastSeenAtMs) || 0,
          logoutAtMs: Number(data.logoutAtMs) || 0,
          status,
        };
      })
      .sort((a, b) => b.loginAtMs - a.loginAtMs);
  } catch {
    return [];
  }
}

export async function fetchAdminAuditLogs(): Promise<AdminAuditLogRecord[]> {
  try {
    const snap = await getDocs(collection(db, 'adminAuditLogs'));
    return snap.docs
      .map((d) => {
        const data = d.data();
        const rawAction = String(data.action ?? 'UPDATE');
        const validActions: AuditAction[] = [
          'LOGIN',
          'LOGOUT',
          'CREATE',
          'UPDATE',
          'DELETE',
          'TOGGLE',
          'SETTINGS',
          'RESET',
        ];
        const action = validActions.includes(rawAction as AuditAction)
          ? (rawAction as AuditAction)
          : 'UPDATE';
        return {
          id: d.id,
          sessionId: String(data.sessionId ?? ''),
          actorAccountId: String(data.actorAccountId ?? ''),
          actorLoginId: String(data.actorLoginId ?? ''),
          actorName: String(data.actorName ?? ''),
          actorRole: (data.actorRole === 'main_admin' ? 'main_admin' : 'staff') as AdminRole,
          action,
          section: String(data.section ?? ''),
          targetTitle: String(data.targetTitle ?? ''),
          details: String(data.details ?? ''),
          timestampMs: Number(data.timestampMs) || 0,
        };
      })
      .sort((a, b) => b.timestampMs - a.timestampMs);
  } catch {
    return [];
  }
}

export async function deleteAdminAuditLog(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminAuditLogs', id));
}

export async function deleteAdminStaffSession(id: string): Promise<void> {
  await deleteDoc(doc(db, 'adminStaffSessions', id));
}

export async function clearAuditLogsBatch(ids: string[]): Promise<void> {
  const chunkSize = 400;
  for (let i = 0; i < ids.length; i += chunkSize) {
    const batch = writeBatch(db);
    ids.slice(i, i + chunkSize).forEach((id) => {
      batch.delete(doc(db, 'adminAuditLogs', id));
    });
    await batch.commit();
  }
}
