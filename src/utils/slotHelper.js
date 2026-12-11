import { formatPrice } from "./currency";
import { STORE_HOURS } from "../config/storeHours";

/**
 * Slot and time utilities. Hours and timezone come from config/storeHours.js.
 *
 * Dates in the cart and checkout are trading days: the date the evening starts on. A trading
 * day's slots run from STORE_HOURS.open to STORE_HOURS.lastSlot, past midnight when the shop
 * closes after it. toCalendarSlot() turns a trading-day slot into the real date and time.
 */

const DAY = 24 * 60;
const toMinutes = hhmm => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const toHHMM = mins => {
  const m = ((mins % DAY) + DAY) % DAY;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const addDays = (dateStr, days) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
};

const OPEN = toMinutes(STORE_HOURS.open);
// Minutes after opening of the last slot (01:45 after a 17:00 open = 525)
const LAST_OFFSET = (toMinutes(STORE_HOURS.lastSlot) - OPEN + DAY) % DAY;
const STEP = STORE_HOURS.slotMinutes;

export const OPENING_HOURS = { open: STORE_HOURS.open, close: STORE_HOURS.close };

/** Offset in minutes from the trading day's opening for an "HH:mm" slot time. */
const slotOffset = time => (toMinutes(time) - OPEN + DAY) % DAY;

/**
 * The shop's current time.
 * @returns {{
 *   dateStr: string,      // current trading day "YYYY-MM-DD" (yesterday's date between midnight and closing)
 *   calendarDate: string, // today's calendar date in the shop's timezone
 *   timeStr: string,      // "HH:mm"
 *   hours: number,
 *   minutes: number,
 *   isAfterClosing: boolean // true once the current trading day has no slot left
 * }}
 */
export function getStoreNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: STORE_HOURS.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const part = type => parts.find(p => p.type === type)?.value ?? "00";

  const calendarDate = `${part("year")}-${part("month")}-${part("day")}`;
  const hours = Number(part("hour")) % 24;
  const minutes = Number(part("minute"));
  const nowMins = hours * 60 + minutes;

  // Between midnight and the last slot of an overnight trading day, we are still in yesterday's.
  const overnight = OPEN + LAST_OFFSET >= DAY;
  const inYesterdaysNight = overnight && nowMins <= OPEN + LAST_OFFSET - DAY;
  const dateStr = inYesterdaysNight ? addDays(calendarDate, -1) : calendarDate;
  const minutesIntoDay = inYesterdaysNight ? nowMins + DAY - OPEN : nowMins - OPEN;

  return {
    dateStr,
    calendarDate,
    timeStr: toHHMM(nowMins),
    hours,
    minutes,
    minutesIntoDay,
    isAfterClosing: minutesIntoDay >= LAST_OFFSET,
  };
}

/** The trading day after the current one, "YYYY-MM-DD". */
export function getNextTradingDay() {
  return addDays(getStoreNow().dateStr, 1);
}

/**
 * Earliest date a customer can pick: the current trading day, or the next one once tonight's
 * last slot has passed.
 */
export function getMinSelectableDate() {
  const { dateStr, isAfterClosing } = getStoreNow();
  return isAfterClosing ? addDays(dateStr, 1) : dateStr;
}

/**
 * "today" for tonight's trading day (also after midnight) or this calendar date's evening,
 * "scheduled" for a later one.
 * @param {string} requestedDate "YYYY-MM-DD"
 */
export function deriveOrderKind(requestedDate) {
  const { dateStr, calendarDate } = getStoreNow();
  return requestedDate === dateStr || requestedDate === calendarDate ? "today" : "scheduled";
}

/**
 * Collection slots for a trading day, in order, e.g. 17:00 ... 23:45, 00:00 ... 01:45.
 * Slots already passed are left out for the current trading day; a past date has none.
 * @param {string} selectedDate "YYYY-MM-DD"
 * @returns {string[]}
 */
export function getAvailableTimeSlots(selectedDate) {
  const { dateStr, minutesIntoDay } = getStoreNow();
  if (!selectedDate || selectedDate < dateStr) return [];

  const isToday = selectedDate === dateStr;
  const slots = [];
  for (let offset = 0; offset <= LAST_OFFSET; offset += STEP) {
    if (isToday && offset <= minutesIntoDay) continue;
    slots.push(toHHMM(OPEN + offset));
  }
  return slots;
}

/** True for a slot after midnight, which falls on the next calendar date. */
export function isAfterMidnight(time) {
  return Boolean(time) && OPEN + slotOffset(time) >= DAY;
}

/**
 * Real calendar date and time for a trading-day slot: ("2026-12-11", "00:30") is
 * { date: "2026-12-12", time: "00:30" }. Use this for anything sent to the API.
 */
export function toCalendarSlot(tradingDate, time) {
  if (!tradingDate || !time) return { date: tradingDate, time };
  return { date: isAfterMidnight(time) ? addDays(tradingDate, 1) : tradingDate, time };
}

/** First slot left for a date, or "". */
export function getDefaultSlotForDate(selectedDate) {
  return getAvailableTimeSlots(selectedDate)[0] ?? "";
}

/**
 * Initial valid slot for the cart or checkout form.
 * @returns {{ requested_date: string, requested_time: string, order_kind: "today" | "scheduled" }}
 */
export function getInitialSlotState() {
  const minDate = getMinSelectableDate();
  return {
    requested_date: minDate,
    requested_time: getAvailableTimeSlots(minDate)[0] ?? STORE_HOURS.open,
    order_kind: deriveOrderKind(minDate),
  };
}

/** True when the time is one of the date's remaining slots. */
export function isSlotValid(date, time) {
  if (!date || !time) return false;
  return getAvailableTimeSlots(date).includes(time);
}

/**
 * Calculates cart items subtotal in the display currency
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
 * Formats an API amount in the display currency (see utils/currency.js)
 * @param {number} amount
 * @returns {string}
 */
export const formatMoney = amount => {
  if (amount === undefined || amount === null || isNaN(amount)) return "—";
  return formatPrice(amount);
};
