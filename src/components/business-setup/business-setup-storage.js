export const PENDING_BUSINESS_SETUP_KEY = "counter-pos-pending-business-setup";

export function savePendingBusinessSetup(details) {
  const safeDetails = { ...details };
  const hadTaxPin = Boolean(safeDetails.taxPin);

  // Never keep passwords or tax identifiers in browser storage.
  delete safeDetails.ownerPassword;
  delete safeDetails.confirmPassword;
  safeDetails.taxPin = "";
  safeDetails.taxPinNeedsReentry = hadTaxPin;

  try {
    window.sessionStorage.setItem(
      PENDING_BUSINESS_SETUP_KEY,
      JSON.stringify(safeDetails),
    );
  } catch {
    // The current setup remains available in memory if browser storage is disabled.
  }
}

export function readPendingBusinessSetup() {
  try {
    const savedDetails = window.sessionStorage.getItem(PENDING_BUSINESS_SETUP_KEY);
    return savedDetails ? JSON.parse(savedDetails) : null;
  } catch {
    return null;
  }
}

export function clearPendingBusinessSetup() {
  try {
    window.sessionStorage.removeItem(PENDING_BUSINESS_SETUP_KEY);
  } catch {
    // Nothing else is required if browser storage is unavailable.
  }
}
