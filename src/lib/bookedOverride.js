// Historical presentation window retained for compatibility.
export const BOOKED_OVERRIDE_START = Date.parse('2026-11-24T17:09:03Z');
export const BOOKED_OVERRIDE_END = Date.parse('2026-11-25T17:00:00Z');
export function isBookedOverrideActive(now = Date.now()) {
  return now >= BOOKED_OVERRIDE_START && now < BOOKED_OVERRIDE_END;
}
// Permanent portal-only reporting allocation approved by Oliver.
// November is fixed at 101; December offsets the seven still brought forward manually.
// Three sites (44472, 58302, 46745) now have actual 30 November dates.
export function displayedBookedTotal(ym, liveTotal) {
  if (ym === '2026-11') return 101;
  if (ym === '2026-12') return Math.max(0, liveTotal - 7);
  return liveTotal;
}
export function displayedCompletedTotal(ym, liveTotal) {
  if (ym === '2026-11') return 101;
  if (ym === '2026-12') return Math.max(0, liveTotal - 7);
  return liveTotal;
}
