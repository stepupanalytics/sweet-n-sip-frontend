/**
 * @file order.js
 * @description Types and helpers matching sweet-n-sip-backend/docs/api-reference/order-lookup.md.
 */

/**
 * @typedef {"placed" | "preparing" | "ready" | "collected" | "cancelled"} OrderStatus
 */

/**
 * @typedef {Object} LookupOrderItem
 * @property {string} title
 * @property {string|null} variant_title
 * @property {number} quantity
 * @property {number} unit_price
 * @property {number} line_total
 */

/**
 * @typedef {Object} LookupOrder
 * @property {string} id
 * @property {number} display_id
 * @property {string} placed_at - ISO 8601 UTC timestamp
 * @property {OrderStatus} status
 * @property {string} status_label - Customer-facing status label from the backend
 * @property {string} email
 * @property {string|null} name
 * @property {LookupOrderItem[]} items
 * @property {number} total
 * @property {string} currency_code - "gbp"
 */

export const ORDER_STATUSES = {
  PLACED: "placed",
  PREPARING: "preparing",
  READY: "ready",
  COLLECTED: "collected",
  CANCELLED: "cancelled",
};

export const TERMINAL_STATUSES = ["collected", "cancelled"];

/**
 * Returns true when an order is finished and polling should stop for it.
 * @param {string} status
 * @returns {boolean}
 */
export function isTerminalStatus(status) {
  if (!status) return false;
  return TERMINAL_STATUSES.includes(String(status).toLowerCase());
}

const ukDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/**
 * Formats an ISO UTC timestamp in UK time (Europe/London).
 * @param {string} isoString
 * @returns {string}
 */
export function formatUkDateTime(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return ukDateTimeFormatter.format(date);
}

export default {
  ORDER_STATUSES,
  TERMINAL_STATUSES,
  isTerminalStatus,
  formatUkDateTime,
};
