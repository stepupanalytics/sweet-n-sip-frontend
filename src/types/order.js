/**
 * @file order.js
 * @description Types and helpers matching sweet-n-sip-backend/docs/api-reference/order-lookup.md.
 */

/**
 * @typedef {"placed" | "preparing" | "ready" | "collected" | "cancelled"} OrderStatus
 */

/**
 * An add-on on an order item, such as Strawberry.
 * @typedef {Object} LookupOrderAddon
 * @property {string} title
 * @property {number} quantity - Same as its item's, unless staff changed the order
 * @property {number} unit_price - Pounds, for one
 * @property {number} line_total - Pounds, for all of them
 */

/**
 * @typedef {Object} LookupOrderItem
 * @property {string} title
 * @property {string|null} variant_title
 * @property {number} quantity
 * @property {number} unit_price - The item alone, without its add-ons
 * @property {number} line_total - The item alone, without its add-ons
 * @property {LookupOrderAddon[]} addons - A–Z by title; [] when it has none
 */

/**
 * What a line costs with its add-ons: the item's `line_total` plus each add-on's. Every item's
 * and add-on's `line_total` add up to the order's `total`.
 * @param {LookupOrderItem} item
 * @returns {number}
 */
export function getItemTotalWithAddons(item) {
  const base = Number(item?.line_total ?? (item?.unit_price || 0) * (item?.quantity || 1)) || 0;
  const addons = Array.isArray(item?.addons) ? item.addons : [];
  return addons.reduce((sum, addon) => sum + (Number(addon.line_total) || 0), base);
}

/**
 * "+ Strawberry" for each add-on; its quantity is shown only when it differs from the item's.
 * @param {LookupOrderItem} item
 * @returns {string[]}
 */
export function getAddonLabels(item) {
  const addons = Array.isArray(item?.addons) ? item.addons : [];
  return addons.map(addon =>
    addon.quantity !== item.quantity
      ? `+\u00a0${addon.title} ×${addon.quantity}`
      : `+\u00a0${addon.title}`
  );
}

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
