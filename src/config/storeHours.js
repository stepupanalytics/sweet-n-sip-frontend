/**
 * Sweet'N'Sip opening hours. Change them here; slots, cart and checkout all read this.
 *
 * A trading day runs from `open` on one date to `close` the next morning when close is earlier
 * than open (17:00 to 02:00). Orders are picked by trading day: "Fri 12 Dec, 00:30" means
 * half past midnight on the night of Friday, i.e. Saturday 13 Dec at 00:30 on the calendar.
 */
export const STORE_HOURS = {
  timeZone: "Europe/London",
  open: "17:00",
  close: "02:00",
  // Last collection slot, so the kitchen isn't taking an order at the minute it closes.
  lastSlot: "01:45",
  slotMinutes: 15,
};
