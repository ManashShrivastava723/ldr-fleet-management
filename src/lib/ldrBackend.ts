import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from './firebase';

export type PortalRole = 'employee' | 'employer';

export interface UserProfile {
  uid: string;
  role: PortalRole;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  companyName?: string;
  createdAtMs?: number;
  loginCount?: number;
  logoutCount?: number;
  lastLoginAtMs?: number;
  lastLogoutAtMs?: number;
  isCurrentlyLoggedIn?: boolean;
}

export interface CandidateApplicationRecord {
  id: string;
  userId: string | null;
  userEmail: string | null;
  candidateName: string;
  phone: string;
  city: string;
  industry: string;
  role: string;
  experience: string;
  jobId: string;
  status: string;
  createdAtMs: number;
}

export interface EmployerMandateRecord {
  id: string;
  userId: string | null;
  userEmail: string | null;
  companyName: string;
  contactName: string;
  phone: string;
  city: string;
  sector: string;
  headcount: string;
  requirement: string;
  status: string;
  createdAtMs: number;
}

export interface ContactInquiryRecord {
  id: string;
  userId: string | null;
  inquiryType: string;
  name: string;
  phone: string;
  message: string;
  status: string;
  createdAtMs: number;
}

export interface SaveResult {
  saved: boolean;
  id?: string;
  warning?: string;
}

const PORTAL_SESSION_ROLE_KEY = 'ldr_portal_session_role';
const PORTAL_SESSION_ID_KEY = 'ldr_portal_session_id';

function createPortalSessionId(): string {
  return `ps_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function savePortalSessionMeta(role: PortalRole, sessionId: string) {
  try {
    sessionStorage.setItem(PORTAL_SESSION_ROLE_KEY, role);
    sessionStorage.setItem(PORTAL_SESSION_ID_KEY, sessionId);
  } catch {
    // Ignore storage unavailability
  }
}

function readPortalSessionMeta(): { role: PortalRole | null; sessionId: string | null } {
  try {
    const rawRole = sessionStorage.getItem(PORTAL_SESSION_ROLE_KEY);
    const role: PortalRole | null =
      rawRole === 'employer' ? 'employer' : rawRole === 'employee' ? 'employee' : null;
    const sessionId = sessionStorage.getItem(PORTAL_SESSION_ID_KEY);
    return { role, sessionId };
  } catch {
    return { role: null, sessionId: null };
  }
}

function clearPortalSessionMeta() {
  try {
    sessionStorage.removeItem(PORTAL_SESSION_ROLE_KEY);
    sessionStorage.removeItem(PORTAL_SESSION_ID_KEY);
  } catch {
    // Ignore
  }
}

async function recordPortalLoginStats(params: {
  user: User;
  role: PortalRole;
  action: 'login' | 'register';
  fullName?: string;
  companyName?: string;
}) {
  const nowMs = Date.now();
  const sessionId = createPortalSessionId();
  savePortalSessionMeta(params.role, sessionId);

  const counterPatch: Record<string, unknown> = {
    totalLogins: increment(1),
    updatedAt: serverTimestamp(),
  };

  if (params.role === 'employer') {
    counterPatch.employerLogins = increment(1);
    counterPatch.lastEmployerLoginAtMs = nowMs;
    if (params.action === 'register') {
      counterPatch.employerRegistrations = increment(1);
    }
  } else {
    counterPatch.employeeLogins = increment(1);
    counterPatch.lastEmployeeLoginAtMs = nowMs;
    if (params.action === 'register') {
      counterPatch.employeeRegistrations = increment(1);
    }
  }

  try {
    await Promise.all([
      setDoc(doc(db, 'portalStats', 'loginCounters'), counterPatch, { merge: true }),
      setDoc(
        doc(db, 'users', params.user.uid),
        {
          uid: params.user.uid,
          role: params.role,
          email: (params.user.email ?? '').toLowerCase(),
          ...(params.fullName ? { fullName: params.fullName } : {}),
          ...(params.companyName ? { companyName: params.companyName } : {}),
          loginCount: increment(1),
          lastLoginAtMs: nowMs,
          isCurrentlyLoggedIn: true,
          lastSessionId: sessionId,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      ),
      addDoc(collection(db, 'portalLoginEvents'), {
        uid: params.user.uid,
        email: (params.user.email ?? '').toLowerCase(),
        displayName:
          params.fullName || params.user.displayName || params.user.email || 'Portal User',
        companyName: params.companyName || '',
        role: params.role,
        action: params.action,
        sessionId,
        timestampMs: nowMs,
        createdAt: serverTimestamp(),
      }),
    ]);
  } catch {
    // Non-blocking: Firebase Auth succeeded even if Firestore logging rules aren't active
  }
}

export function mapFirebaseError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code ?? '')
      : '';
  const msg = error instanceof Error ? error.message : String(error ?? '');

  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your credentials and try again.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment or reset your password.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method).';
    case 'permission-denied':
    case 'firestore/permission-denied':
      return 'Database permission denied. Please publish the Firestore rules for ldr-fleet-b1f90.';
    case 'unavailable':
      return 'Firebase service is temporarily unreachable. Please check your internet connection.';
    default:
      return msg || 'Unable to reach Firebase right now. Please try again.';
  }
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid,
      role: data.role === 'employer' ? 'employer' : 'employee',
      fullName: String(data.fullName ?? ''),
      email: String(data.email ?? ''),
      phone: String(data.phone ?? ''),
      city: String(data.city ?? ''),
      companyName: data.companyName ? String(data.companyName) : undefined,
      createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : undefined,
      loginCount: typeof data.loginCount === 'number' ? data.loginCount : undefined,
      logoutCount: typeof data.logoutCount === 'number' ? data.logoutCount : undefined,
      lastLoginAtMs: typeof data.lastLoginAtMs === 'number' ? data.lastLoginAtMs : undefined,
      lastLogoutAtMs: typeof data.lastLogoutAtMs === 'number' ? data.lastLogoutAtMs : undefined,
      isCurrentlyLoggedIn: Boolean(data.isCurrentlyLoggedIn),
    };
  } catch {
    return null;
  }
}

export async function registerPortalUser(input: {
  email: string;
  password: string;
  role: PortalRole;
  fullName: string;
  phone: string;
  city: string;
  companyName?: string;
  remember?: boolean;
}): Promise<{ user: User; profile: UserProfile }> {
  await setPersistence(
    auth,
    input.remember === false ? browserSessionPersistence : browserLocalPersistence,
  );
  const cred = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password,
  );
  await updateProfile(cred.user, {
    displayName: input.companyName?.trim() || input.fullName.trim(),
  });

  const nowMs = Date.now();
  const profile: UserProfile = {
    uid: cred.user.uid,
    role: input.role,
    fullName: input.fullName.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim(),
    city: input.city.trim(),
    companyName: input.companyName?.trim() || undefined,
    createdAtMs: nowMs,
    loginCount: 1,
    logoutCount: 0,
    lastLoginAtMs: nowMs,
    isCurrentlyLoggedIn: true,
  };

  try {
    await setDoc(doc(db, 'users', cred.user.uid), {
      ...profile,
      // recordPortalLoginStats atomically increments loginCount by 1
      loginCount: 0,
      companyName: profile.companyName ?? null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Auth succeeded even if Firestore rules aren't configured yet
  }

  await recordPortalLoginStats({
    user: cred.user,
    role: input.role,
    action: 'register',
    fullName: profile.fullName,
    companyName: profile.companyName,
  });

  return { user: cred.user, profile };
}

export async function loginPortalUser(input: {
  email: string;
  password: string;
  remember?: boolean;
  expectedRole?: PortalRole;
}): Promise<{ user: User; profile: UserProfile | null }> {
  await setPersistence(
    auth,
    input.remember === false ? browserSessionPersistence : browserLocalPersistence,
  );
  const cred = await signInWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password,
  );
  const profile = await fetchUserProfile(cred.user.uid);
  const resolvedRole: PortalRole = profile?.role ?? input.expectedRole ?? 'employee';

  await recordPortalLoginStats({
    user: cred.user,
    role: resolvedRole,
    action: 'login',
    fullName: profile?.fullName || cred.user.displayName || undefined,
    companyName: profile?.companyName,
  });

  return { user: cred.user, profile };
}

export async function sendPortalPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutPortalUser(): Promise<void> {
  // IMPORTANT: Write logout stats & events BEFORE signOut(auth) so request.auth is still valid
  const currentUser = auth.currentUser;
  if (currentUser) {
    const nowMs = Date.now();
    const meta = readPortalSessionMeta();
    const profile = await fetchUserProfile(currentUser.uid);
    const resolvedRole: PortalRole = profile?.role ?? meta.role ?? 'employee';

    const counterPatch: Record<string, unknown> = {
      totalLogouts: increment(1),
      updatedAt: serverTimestamp(),
    };
    if (resolvedRole === 'employer') {
      counterPatch.employerLogouts = increment(1);
      counterPatch.lastEmployerLogoutAtMs = nowMs;
    } else {
      counterPatch.employeeLogouts = increment(1);
      counterPatch.lastEmployeeLogoutAtMs = nowMs;
    }

    try {
      await Promise.all([
        setDoc(doc(db, 'portalStats', 'loginCounters'), counterPatch, { merge: true }),
        setDoc(
          doc(db, 'users', currentUser.uid),
          {
            logoutCount: increment(1),
            lastLogoutAtMs: nowMs,
            isCurrentlyLoggedIn: false,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        ),
        addDoc(collection(db, 'portalLoginEvents'), {
          uid: currentUser.uid,
          email: (currentUser.email ?? '').toLowerCase(),
          displayName: profile?.fullName || currentUser.displayName || currentUser.email || 'Portal User',
          companyName: profile?.companyName || '',
          role: resolvedRole,
          action: 'logout',
          sessionId: meta.sessionId || '',
          timestampMs: nowMs,
          createdAt: serverTimestamp(),
        }),
      ]);
    } catch {
      // Do not block signOut if Firestore rules or network fail
    }
  }

  clearPortalSessionMeta();
  await signOut(auth);
}

export async function saveCandidateApplication(
  input: {
    candidateName: string;
    phone: string;
    city: string;
    industry?: string;
    role?: string;
    experience?: string;
  },
  channel: 'whatsapp' | 'email' = 'whatsapp',
): Promise<SaveResult> {
  const currentUser = auth.currentUser;

  try {
    const docRef = await addDoc(collection(db, 'candidateApplications'), {
      userId: currentUser?.uid ?? null,
      userEmail: currentUser?.email ?? null,
      candidateName: input.candidateName.trim(),
      phone: input.phone.trim(),
      city: input.city.trim(),
      industry: input.industry?.trim() || 'General',
      role: input.role?.trim() || 'General Role Inquiry',
      experience: input.experience?.trim() || 'Not specified',
      jobId: 'DIRECT-CV',
      status:
        channel === 'email'
          ? 'Redirected to Email to Send CV'
          : 'Redirected to WhatsApp to Send CV',
      source: channel === 'email' ? 'web-quick-cv-email' : 'web-quick-cv-whatsapp',
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
    return { saved: true, id: docRef.id };
  } catch (err) {
    return { saved: false, warning: mapFirebaseError(err) };
  }
}

export async function fetchMyCandidateApplications(
  uid: string,
): Promise<CandidateApplicationRecord[]> {
  const q = query(
    collection(db, 'candidateApplications'),
    where('userId', '==', uid),
  );
  const snap = await getDocs(q);
  const list: CandidateApplicationRecord[] = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId ? String(data.userId) : null,
      userEmail: data.userEmail ? String(data.userEmail) : null,
      candidateName: String(data.candidateName ?? ''),
      phone: String(data.phone ?? ''),
      city: String(data.city ?? ''),
      industry: String(data.industry ?? 'General'),
      role: String(data.role ?? 'General Role Inquiry'),
      experience: String(data.experience ?? ''),
      jobId: String(data.jobId ?? 'DIRECT-CV'),
      status: String(data.status ?? 'Submitted'),
      createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
    };
  });
  return list.sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export async function saveEmployerMandate(input: {
  companyName: string;
  contactName: string;
  phone: string;
  city: string;
  sector?: string;
  headcount?: string;
  requirement?: string;
}): Promise<SaveResult> {
  const currentUser = auth.currentUser;
  try {
    const docRef = await addDoc(collection(db, 'employerMandates'), {
      userId: currentUser?.uid ?? null,
      userEmail: currentUser?.email ?? null,
      companyName: input.companyName.trim(),
      contactName: input.contactName.trim(),
      phone: input.phone.trim(),
      city: input.city.trim(),
      sector: input.sector?.trim() || 'General',
      headcount: input.headcount?.trim() || '',
      requirement: input.requirement?.trim() || '',
      status: 'Pending Coordinator Review',
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
    return { saved: true, id: docRef.id };
  } catch (err) {
    return { saved: false, warning: mapFirebaseError(err) };
  }
}

export async function fetchMyEmployerMandates(
  uid: string,
): Promise<EmployerMandateRecord[]> {
  const q = query(
    collection(db, 'employerMandates'),
    where('userId', '==', uid),
  );
  const snap = await getDocs(q);
  const list: EmployerMandateRecord[] = snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      userId: data.userId ? String(data.userId) : null,
      userEmail: data.userEmail ? String(data.userEmail) : null,
      companyName: String(data.companyName ?? ''),
      contactName: String(data.contactName ?? ''),
      phone: String(data.phone ?? ''),
      city: String(data.city ?? ''),
      sector: String(data.sector ?? ''),
      headcount: String(data.headcount ?? ''),
      requirement: String(data.requirement ?? ''),
      status: String(data.status ?? 'Pending'),
      createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
    };
  });
  return list.sort((a, b) => b.createdAtMs - a.createdAtMs);
}

export async function saveContactInquiry(input: {
  inquiryType: string;
  name: string;
  phone: string;
  message: string;
}): Promise<SaveResult> {
  try {
    const docRef = await addDoc(collection(db, 'contactInquiries'), {
      userId: auth.currentUser?.uid ?? null,
      inquiryType: input.inquiryType.trim(),
      name: input.name.trim(),
      phone: input.phone.trim(),
      message: input.message.trim(),
      status: 'New',
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
    return { saved: true, id: docRef.id };
  } catch (err) {
    return { saved: false, warning: mapFirebaseError(err) };
  }
}
