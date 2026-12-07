// Historical presentation window retained for compatibility.
export const BOOKED_OVERRIDE_START = Date.parse('2026-11-24T17:09:03Z');
export const BOOKED_OVERRIDE_END = Date.parse('2026-11-25T17:00:00Z');
export function isBookedOverrideActive(now = Date.now()) {
  return now >= BOOKED_OVERRIDE_START && now < BOOKED_OVERRIDE_END;
}
// November reporting remains fixed at 101.
// The remaining one-site allocation applies to December bookings only.
// Six stores now recorded on 30 November: 44519, 30107, 50030, 72837, 72349, 73432.
export function displayedBookedTotal(ym, liveTotal) {
  if (ym === '2026-11') return 101;
  if (ym === '2026-12') return Math.max(0, liveTotal - 1);
  return liveTotal;
}
// Completed sites use actual live records so new December completions appear immediately.
export function displayedCompletedTotal(ym, liveTotal) {
  if (ym === '2026-11') return 101;
  return liveTotal;
}
