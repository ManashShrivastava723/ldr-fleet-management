export const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} { allow read: if true; allow create, update: if request.auth != null && request.auth.uid == userId; }
    match /jobs/{jobId} { allow read: if true; allow create, update, delete: if request.auth != null; }
    match /jobPostings/{docId} { allow read, write: if true; }
    match /adminHeroSlides/{docId} { allow read, write: if true; }
    match /adminNotices/{docId} { allow read, write: if true; }
    match /adminSettings/{docId} { allow read, write: if true; }
    match /adminMedia/{docId} { allow read, write: if true; }
    match /adminBranches/{docId} { allow read, write: if true; }
    match /adminPolicies/{docId} { allow read, write: if true; }
    match /adminLegalDocs/{docId} { allow read, write: if true; }
    match /adminJobSectors/{docId} { allow read, write: if true; }
    match /adminStaffAccounts/{docId} { allow read, write: if true; }
    match /adminStaffSessions/{docId} { allow read, write: if true; }
    match /adminAuditLogs/{docId} { allow read, write: if true; }
    match /portalStats/{docId} { allow read, write: if true; }
    match /portalLoginEvents/{docId} { allow read, write: if true; }
    match /candidateApplications/{docId} { allow read, create, update, delete: if true; }
    match /employerMandates/{docId} { allow read, create, update, delete: if true; }
    match /contactInquiries/{docId} { allow read, create, update, delete: if true; }
  }
}`;

export function formatDateTime(ms: number): string {
  if (!ms) return '—';
  try {
    return new Date(ms).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return new Date(ms).toLocaleString();
  }
}

export function isSessionStale(
  status: string,
  logoutMs: number,
  lastSeenMs: number,
  loginMs: number,
  nowMs = Date.now(),
): boolean {
  const refMs = lastSeenMs || loginMs;
  return status === 'active' && !logoutMs && Boolean(refMs) && nowMs - refMs > 180_000;
}

export function formatDuration(
  loginMs: number,
  logoutMs: number,
  lastSeenMs: number,
  status: string,
): string {
  if (!loginMs) return '—';
  const endMs = logoutMs > loginMs ? logoutMs : lastSeenMs > loginMs ? lastSeenMs : Date.now();
  const diffSec = Math.max(0, Math.round((endMs - loginMs) / 1000));
  let label: string;
  if (diffSec < 60) {
    label = `${diffSec}s`;
  } else {
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) {
      label = `${mins}m ${diffSec % 60}s`;
    } else {
      const hrs = Math.floor(mins / 60);
      const remMins = mins % 60;
      label = `${hrs}h ${remMins}m`;
    }
  }
  if (isSessionStale(status, logoutMs, lastSeenMs, loginMs)) {
    return `${label} (tab closed)`;
  }
  return label;
}
