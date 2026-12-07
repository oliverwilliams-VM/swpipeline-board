// Reporting uses actual Monday data; no manual monthly adjustments.
export const BOOKED_OVERRIDE_START = 0;
export const BOOKED_OVERRIDE_END = 0;
export function isBookedOverrideActive() {
  return false;
}
export function displayedBookedTotal(ym, liveTotal) {
  return liveTotal;
}
export function displayedCompletedTotal(ym, liveTotal) {
  return liveTotal;
}
