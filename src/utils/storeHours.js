import { STORE_HOURS } from "../config/storeHours";

const toMinutes = hhmm => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Minutes since midnight in the store's timezone, plus the weekday (0 = Sunday). */
function storeClock(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: STORE_HOURS.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = type => parts.find(p => p.type === type)?.value;
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return {
    minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
    weekday: days.indexOf(get("weekday")),
  };
}

/**
 * Whether the cabin is open right now, from config/storeHours.js. When closing is earlier than
 * opening (17:00 to 02:00), the hours after midnight belong to the previous evening.
 * @returns {{ isOpen: boolean, weekday: number }} weekday: the evening the visit belongs to
 */
export function getOpenStatus(date = new Date()) {
  const { minutes, weekday } = storeClock(date);
  const open = toMinutes(STORE_HOURS.open);
  const close = toMinutes(STORE_HOURS.close);
  const overnight = close <= open;
  const isOpen = overnight
    ? minutes >= open || minutes < close
    : minutes >= open && minutes < close;
  const evening = overnight && minutes < close ? (weekday + 6) % 7 : weekday;
  return { isOpen, weekday: evening };
}
