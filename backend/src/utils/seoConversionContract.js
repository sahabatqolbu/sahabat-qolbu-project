// Preparatory internal contract only. No database access or external export.
const CHANNELS = new Set(["google_organic_candidate","google_paid_candidate","other_candidate","unknown"]);
export function normalizeAcquisitionCandidate(channel, consent, staffAssisted) {
  if (staffAssisted === true) return { channel: "unknown", evidence: "staff_assisted" };
  if (consent !== true) return { channel: "unknown", evidence: "no_consent" };
  if (typeof channel !== "string" || !CHANNELS.has(channel) || channel === "unknown")
    return { channel: "unknown", evidence: "unattributed" };
  return { channel, evidence: "unverified_candidate" };
}

// Only call with server-side transaction receipt. A successful HTTP response alone is not proof.
export function registrationEventKey({ userId, committed, newlyCreated, staffAssisted } = {}) {
  if (committed !== true || newlyCreated !== true || staffAssisted !== false ||
      !Number.isSafeInteger(userId) || userId <= 0) return null;
  return "sq_web_registration:" + userId;
}

// Evidence shape check only; caller must enforce Finance authorization, amount allocation,
// program-specific thresholds and reversals. Never use this function to mark DP as paid.
export function hasVerifiedPaymentEvidence(record) {
  if (!record || record.proofStatus !== "VERIFIED" ||
      !Number.isSafeInteger(record.verifiedBy) || record.verifiedBy <= 0 ||
      !Number.isSafeInteger(record.id) || record.id <= 0) return false;
  const timestamp = record.verifiedAt;
  if (!(timestamp instanceof Date) || !Number.isFinite(timestamp.getTime())) return false;
  const amount = record.amount;
  if (typeof amount !== "string" || !/^\d{1,13}(\.\d{1,2})?$/.test(amount)) return false;
  return /[1-9]/.test(amount);
}
