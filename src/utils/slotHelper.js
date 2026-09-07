/**
 * Slot & Time Utilities for Europe/Amsterdam Timezone
 *
 * Operating hours: 11:30 – 21:30 Europe/Amsterdam daily
 * 15-minute slot grid: 11:30, 11:45, 12:00, ..., 21:30
 * Order kind: "today" (same calendar day in Amsterdam) | "scheduled" (future calendar day)
 */

/**
 * Returns current date/time info in Europe/Amsterdam timezone
 * @returns {{
 *   dateStr: string, // "YYYY-MM-DD"
 *   timeStr: string, // "HH:mm"
 *   hours: number,
 *   minutes: number,
 *   isAfterClosing: boolean // true if after 21:30 Amsterdam
 * }}
 */
export function getAmsterdamNow() {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date());
  const findPart = t => parts.find(p => p.type === t)?.value ?? "00";

  const year = findPart("year");
  const month = findPart("month");
  const day = findPart("day");
  const hours = Number(findPart("hour"));
  const minutes = Number(findPart("minute"));

  const dateStr = `${year}-${month}-${day}`;
  const timeStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  const isAfterClosing = hours * 60 + minutes >= 21 * 60 + 30;

  return { dateStr, timeStr, hours, minutes, isAfterClosing };
}

/**
 * Returns tomorrow's date string "YYYY-MM-DD" in Europe/Amsterdam
 * @returns {string}
 */
export function getTomorrowAmsterdam() {
  const { dateStr } = getAmsterdamNow();
  const [y, m, d] = dateStr.split("-").map(Number);
  const nextDayUtc = new Date(Date.UTC(y, m - 1, d + 1, 12, 0, 0));
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(nextDayUtc);
}

/**
 * Returns minimum selectable date in "YYYY-MM-DD" format.
 * If current Amsterdam time is after 21:30, returns tomorrow's date.
 * Otherwise returns today's date.
 * @returns {string}
 */
export function getMinSelectableDate() {
  const { dateStr, isAfterClosing } = getAmsterdamNow();
  return isAfterClosing ? getTomorrowAmsterdam() : dateStr;
}

/**
 * Derives order_kind from selected date in Europe/Amsterdam:
 * - Same calendar day -> "today"
 * - Future calendar day -> "scheduled"
 * @param {string} requestedDate "YYYY-MM-DD"
 * @returns {"today" | "scheduled"}
 */
export function deriveOrderKind(requestedDate) {
  const { dateStr } = getAmsterdamNow();
  return requestedDate === dateStr ? "today" : "scheduled";
}

/**
 * Generates available 15-minute time slots (11:30–21:30) for a given date.
 * Skips past slots if selectedDate is today in Europe/Amsterdam.
 * Returns empty array if selectedDate is today and after 21:30 Amsterdam, or if in the past.
 * @param {string} selectedDate "YYYY-MM-DD"
 * @returns {string[]} Array of "HH:mm" slot strings
 */
export function getAvailableTimeSlots(selectedDate) {
  const { dateStr, hours: nowHours, minutes: nowMinutes, isAfterClosing } = getAmsterdamNow();

  if (!selectedDate || selectedDate < dateStr) {
    return []; // Date in the past
  }

  const isToday = selectedDate === dateStr;

  if (isToday && isAfterClosing) {
    return []; // Today is closed after 21:30
  }

  const slots = [];
  const startMinutes = 11 * 60 + 30; // 11:30
  const endMinutes = 21 * 60 + 30; // 21:30

  for (let mins = startMinutes; mins <= endMinutes; mins += 15) {
    if (isToday && mins <= nowHours * 60 + nowMinutes) {
      continue; // Skip past slots for today
    }
    const h = String(Math.floor(mins / 60)).padStart(2, "0");
    const m = String(mins % 60).padStart(2, "0");
    slots.push(`${h}:${m}`);
  }

  return slots;
}

/**
 * Returns the default / first available time slot for a date, or empty string if none
 * @param {string} selectedDate
 * @returns {string} "HH:mm" or ""
 */
export function getDefaultSlotForDate(selectedDate) {
  const slots = getAvailableTimeSlots(selectedDate);
  return slots.length > 0 ? slots[0] : "";
}

/**
 * Returns initial valid slot state for the cart or checkout form
 * @returns {{
 *   requested_date: string,
 *   requested_time: string,
 *   order_kind: "today" | "scheduled"
 * }}
 */
export function getInitialSlotState() {
  const minDate = getMinSelectableDate();
  const slots = getAvailableTimeSlots(minDate);
  const time = slots.length > 0 ? slots[0] : "11:30";
  return {
    requested_date: minDate,
    requested_time: time,
    order_kind: deriveOrderKind(minDate),
  };
}

/**
 * Checks if a given date + time is valid on the 15-minute grid (11:30–21:30) and not in the past
 * @param {string} date "YYYY-MM-DD"
 * @param {string} time "HH:mm"
 * @returns {boolean}
 */
export function isSlotValid(date, time) {
  if (!date || !time) return false;
  const slots = getAvailableTimeSlots(date);
  return slots.includes(time);
}

/**
 * Calculates cart items subtotal in EUR decimal
 * @param {Array<{ unit_price: number, quantity: number }>} items
 * @returns {number}
 */
export const calculateCartSubtotal = items => {
  if (!Array.isArray(items)) return 0;
  return items.reduce(
    (sum, item) => sum + (Number(item.unit_price) || 0) * (Number(item.quantity) || 1),
    0
  );
};

/**
 * Formats a decimal Euro number into Dutch locale currency string (e.g. € 19,95)
 * @param {number} amount
 * @returns {string}
 */
export const formatEUR = amount => {
  if (amount === undefined || amount === null || isNaN(amount)) return "—";
  return new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(
    Number(amount)
  );
};
