/**
 * @file order.js
 * @description Type definitions and status constants for Feature 9: Operational Workflow & Restaurant States.
 */

/**
 * @typedef {("created" | "accepted" | "placed" | "preparing" | "ready-for-delivery" | "ready_for_delivery" | "out-for-delivery" | "out_for_delivery" | "delivered" | "ready-for-pickup" | "ready_for_pickup" | "picked-up" | "picked_up" | "cancelled" | "rejected")} OperationalStatus
 */

/**
 * @typedef {("today" | "scheduled")} OrderKind
 */

/**
 * @typedef {("pickup" | "delivery")} FulfillmentType
 */

/**
 * @typedef {Object} ViteStatusMeaning
 * @property {string} key - e.g. "awaiting_acceptance", "accepted_payable", "in_kitchen", "ready_pickup", "out_for_delivery", "delivered", "rejected", "cancelled"
 * @property {string} label - Customer-facing localized label
 * @property {string} description - Customer-facing localized description
 * @property {boolean} can_pay - Whether customer is allowed to execute payment for this order
 * @property {string} [pay_url] - Direct payment URL
 */

/**
 * @typedef {Object} StoredBuild
 * @property {"flatbread" | "pita" | "bowl"} base_id
 * @property {string|null} pita_variant_id
 * @property {string|null} bowl_base_id
 * @property {string} main_id
 * @property {string[]} addon_ids
 * @property {string[]} sauce_ids
 * @property {{base: string, pita_variant: string|null, bowl_base: string|null, main: string, addons: string[], sauces: string[]}} selections - Display names
 */

/**
 * Lines stored before the current menu return null for build, nutrition, total_grams and
 * nutrition_includes_extras.
 * @typedef {Object} GuestOrderItem
 * @property {string} id
 * @property {string|null} [title]
 * @property {string|null} [variant_id]
 * @property {number} quantity
 * @property {number|null} [unit_price] - EUR, includes extras
 * @property {number|null} [total]
 * @property {StoredBuild|null} [build] - null for a single item
 * @property {import("../utils/nutrition").Nutrition|null} [nutrition] - Saved at order time, extras not included
 * @property {number|null} [total_grams]
 * @property {boolean|null} [nutrition_includes_extras]
 */

/**
 * @typedef {Object} GuestOrderTracking
 * @property {string} order_id
 * @property {number|string|null} [display_id]
 * @property {string} status
 * @property {string} payment_status
 * @property {OperationalStatus} operational_status
 * @property {OrderKind} order_kind
 * @property {FulfillmentType} fulfillment_type
 * @property {string|null} [location_id]
 * @property {{id: string, slug: string, name: string, address: string, phone: string, postal_code?: string, city?: string}|null} [location]
 * @property {string|null} [requested_date]
 * @property {string|null} [requested_time]
 * @property {string|null} [customer_name]
 * @property {string} customer_email
 * @property {string|null} [customer_phone]
 * @property {string|null} [order_notes]
 * @property {{address_1?: string|null, postal_code?: string|null, city?: string|null}|null} [shipping_address]
 * @property {GuestOrderItem[]} items
 * @property {import("../utils/nutrition").Nutrition|null} [nutrition] - Sum of items[].nutrition * quantity
 * @property {number} [nutrition_lines_included]
 * @property {number} [nutrition_lines_skipped] - Lines with nutrition === null
 * @property {number|null} [total]
 * @property {string} currency_code
 * @property {string} created_at
 * @property {string|null} [paid_at]
 * @property {ViteStatusMeaning} vite_status_meaning
 */

export const OPERATIONAL_STATUSES = {
  CREATED: "created",
  ACCEPTED: "accepted",
  PLACED: "placed",
  PREPARING: "preparing",
  READY_FOR_DELIVERY: "ready-for-delivery",
  OUT_FOR_DELIVERY: "out-for-delivery",
  DELIVERED: "delivered",
  READY_FOR_PICKUP: "ready-for-pickup",
  PICKED_UP: "picked-up",
  CANCELLED: "cancelled",
  REJECTED: "rejected",
};

export const TERMINAL_STATUSES = ["delivered", "picked-up", "picked_up", "rejected", "cancelled"];

/**
 * Checks whether an order is in a terminal state (where polling should stop).
 * @param {string} status
 * @returns {boolean}
 */
export function isTerminalStatus(status) {
  if (!status) return false;
  return TERMINAL_STATUSES.includes(status.toLowerCase());
}

export default {
  OPERATIONAL_STATUSES,
  TERMINAL_STATUSES,
  isTerminalStatus,
};
