const SESSION_KEY = "counter-pos-pending-business-setup";
const DRAFT_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

function normalizeEmail(email) {
  return email?.trim().toLowerCase() || "";
}

function draftKey(email) {
  return SESSION_KEY + ":" + normalizeEmail(email);
}

export function savePendingBusinessSetup(details) {
  const safeDetails = { ...details };
  delete safeDetails.ownerPassword;
  delete safeDetails.confirmPassword;
  safeDetails.taxPinNeedsReentry = Boolean(safeDetails.taxPin || safeDetails.taxPinNeedsReentry);
  safeDetails.taxPin = "";

  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(safeDetails));
  } catch {
    // The confirmation link can still use the browser-wide draft.
  }

  try {
    window.localStorage.setItem(draftKey(details.ownerEmail), JSON.stringify({
      details: safeDetails,
      expiresAt: Date.now() + DRAFT_LIFETIME_MS,
    }));
  } catch {
    // The original tab can still use the session draft.
  }
}

export function readPendingBusinessSetup(email) {
  const owner = normalizeEmail(email);
  if (owner) {
    try {
      const draft = JSON.parse(window.localStorage.getItem(draftKey(owner)));
      if (draft?.expiresAt > Date.now() && normalizeEmail(draft.details?.ownerEmail) === owner) {
        return draft.details;
      }
      if (draft) window.localStorage.removeItem(draftKey(owner));
    } catch {
      // Try the original tab's draft.
    }
  }

  try {
    const draft = JSON.parse(window.sessionStorage.getItem(SESSION_KEY));
    return draft && (!owner || normalizeEmail(draft.ownerEmail) === owner) ? draft : null;
  } catch {
    return null;
  }
}

export function clearPendingBusinessSetup(email) {
  const owner = normalizeEmail(email);
  if (!owner) return;

  try {
    window.localStorage.removeItem(draftKey(owner));
  } catch {
    // Browser storage may be unavailable.
  }

  try {
    const draft = JSON.parse(window.sessionStorage.getItem(SESSION_KEY));
    if (normalizeEmail(draft?.ownerEmail) === owner) {
      window.sessionStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // Browser storage may be unavailable.
  }
}
