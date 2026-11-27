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
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { JOB_OPENINGS, type JobOpening } from '../data/jobs';
import { auth, db, storage } from './firebase';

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
  resumeFileName: string;
  resumeUrl?: string;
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

export interface LiveJobOpening extends JobOpening {
  firestoreDocId?: string;
  employerUid?: string;
  createdAtMs?: number;
}

export interface SaveResult {
  saved: boolean;
  id?: string;
  resumeUrl?: string;
  warning?: string;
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
  };

  try {
    await setDoc(doc(db, 'users', cred.user.uid), {
      ...profile,
      companyName: profile.companyName ?? null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Auth succeeded even if Firestore rules aren't configured yet
  }

  return { user: cred.user, profile };
}

export async function loginPortalUser(input: {
  email: string;
  password: string;
  remember?: boolean;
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
  return { user: cred.user, profile };
}

export async function sendPortalPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutPortalUser(): Promise<void> {
  await signOut(auth);
}

async function tryUploadResume(
  file: File,
  uid: string | null,
): Promise<string | undefined> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `cvs/${uid ?? 'guest'}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, path);

  const uploadTask = (async () => {
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  })();

  const timeout = new Promise<undefined>((resolve) =>
    window.setTimeout(() => resolve(undefined), 5500),
  );

  try {
    return await Promise.race([uploadTask, timeout]);
  } catch {
    return undefined;
  }
}

export async function saveCandidateApplication(
  input: {
    candidateName: string;
    phone: string;
    city: string;
    industry?: string;
    role?: string;
    experience?: string;
    jobId?: string;
    resumeFileName?: string;
  },
  resumeFile?: File | null,
): Promise<SaveResult> {
  const currentUser = auth.currentUser;
  let resumeUrl: string | undefined;

  if (resumeFile) {
    resumeUrl = await tryUploadResume(resumeFile, currentUser?.uid ?? null);
  }

  try {
    const docRef = await addDoc(collection(db, 'candidateApplications'), {
      userId: currentUser?.uid ?? null,
      userEmail: currentUser?.email ?? null,
      candidateName: input.candidateName.trim(),
      phone: input.phone.trim(),
      city: input.city.trim(),
      industry: input.industry?.trim() || 'General',
      role: input.role?.trim() || 'General Opening',
      experience: input.experience?.trim() || 'Not specified',
      jobId: input.jobId?.trim() || 'DIRECT-CV',
      resumeFileName: input.resumeFileName?.trim() || '',
      resumeUrl: resumeUrl ?? null,
      status: 'Submitted via WhatsApp',
      source: 'web-quick-cv',
      createdAtMs: Date.now(),
      createdAt: serverTimestamp(),
    });
    return { saved: true, id: docRef.id, resumeUrl };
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
      role: String(data.role ?? 'General Opening'),
      experience: String(data.experience ?? ''),
      jobId: String(data.jobId ?? 'DIRECT-CV'),
      resumeFileName: String(data.resumeFileName ?? ''),
      resumeUrl: data.resumeUrl ? String(data.resumeUrl) : undefined,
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

function slugifyJob(title: string, city: string): string {
  const base = `${title}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `${base}-${Date.now().toString(36)}`;
}

export async function publishEmployerJob(input: {
  title: string;
  sectorLabel: string;
  industrySlug: string;
  companyDisplay: string;
  jobType: JobOpening['jobType'];
  city: string;
  state: string;
  experience: string;
  vacancies: string;
  salaryRange: string;
  eligibilityType: string;
  shortSummary: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
}): Promise<LiveJobOpening> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in as an Employer before posting a job opening.');
  }

  const refCode = `LDR-${Math.floor(200 + Math.random() * 799)}`;
  const slug = slugifyJob(input.title, input.city);
  const nowMs = Date.now();

  const payload = {
    id: refCode,
    slug,
    title: input.title.trim(),
    sectorLabel: input.sectorLabel,
    industrySlug: input.industrySlug,
    companyDisplay: input.companyDisplay.trim() || 'LDR Fleet Client Mandate',
    jobType: input.jobType,
    city: input.city.trim(),
    state: input.state.trim() || 'India',
    experience: input.experience.trim() || '1–3 Years',
    vacancies: input.vacancies.trim() || '01',
    salaryRange: input.salaryRange.trim() || 'Competitive / As per industry',
    eligibilityType: input.eligibilityType.trim() || 'Relevant Qualification & KYC',
    isNew: true,
    shortSummary: input.shortSummary.trim(),
    overview: input.overview.trim() || input.shortSummary.trim(),
    responsibilities: input.responsibilities.filter((r) => r.trim().length > 0),
    requirements: input.requirements.filter((r) => r.trim().length > 0),
    employerUid: user.uid,
    createdAtMs: nowMs,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'jobs'), payload);
  return {
    ...payload,
    firestoreDocId: docRef.id,
  };
}

export async function deleteEmployerJob(firestoreDocId: string): Promise<void> {
  await deleteDoc(doc(db, 'jobs', firestoreDocId));
}

export async function fetchLiveJobOpenings(): Promise<LiveJobOpening[]> {
  try {
    const snap = await getDocs(collection(db, 'jobs'));
    const liveJobs: LiveJobOpening[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        firestoreDocId: d.id,
        employerUid: data.employerUid ? String(data.employerUid) : undefined,
        id: String(data.id ?? d.id.slice(0, 8).toUpperCase()),
        slug: String(data.slug ?? d.id),
        title: String(data.title ?? 'Untitled Opening'),
        sectorLabel: String(data.sectorLabel ?? 'Transportation & Logistics'),
        industrySlug: String(data.industrySlug ?? 'transportation-logistics'),
        companyDisplay: String(data.companyDisplay ?? 'LDR Fleet Client Mandate'),
        jobType:
          data.jobType === 'Shift / Operations' ||
          data.jobType === 'Contract / Project' ||
          data.jobType === 'Advisory Info'
            ? data.jobType
            : 'Full Time',
        city: String(data.city ?? 'Delhi NCR'),
        state: String(data.state ?? 'India'),
        experience: String(data.experience ?? '1–3 Years'),
        vacancies: String(data.vacancies ?? '01'),
        salaryRange: String(data.salaryRange ?? 'Competitive'),
        eligibilityType: String(data.eligibilityType ?? 'Relevant Qualification'),
        isNew: data.isNew !== false,
        shortSummary: String(data.shortSummary ?? ''),
        overview: String(data.overview ?? data.shortSummary ?? ''),
        responsibilities: Array.isArray(data.responsibilities)
          ? data.responsibilities.map(String)
          : [],
        requirements: Array.isArray(data.requirements)
          ? data.requirements.map(String)
          : [],
        createdAtMs: typeof data.createdAtMs === 'number' ? data.createdAtMs : 0,
      };
    });

    liveJobs.sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
    const liveSlugs = new Set(liveJobs.map((j) => j.slug));
    const staticFallback = JOB_OPENINGS.filter((j) => !liveSlugs.has(j.slug));
    return [...liveJobs, ...staticFallback];
  } catch {
    return JOB_OPENINGS;
  }
}
