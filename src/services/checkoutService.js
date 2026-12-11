import apiClient from "./apiClient";

/**
 * Submits checkout step 1 details:
 * Guest contact details, location, fulfillment type, order scheduling (today/scheduled), and cart items.
 *
 * @param {Object} payload
 * @param {string} payload.name - Customer's full name
 * @param {string} payload.email - Customer's email
 * @param {string} payload.phone - Customer's phone
 * @param {string} payload.location_id - Stock location ID
 * @param {"pickup"|"delivery"} payload.fulfillment_type - Fulfillment type
 * @param {string} [payload.address] - Required if fulfillment_type is "delivery"
 * @param {string} [payload.postal_code] - Required if fulfillment_type is "delivery"
 * @param {string} [payload.order_notes] - Optional delivery / kitchen notes
 * @param {"today"|"scheduled"} payload.order_kind - Order kind ("today" | "scheduled")
 * @param {string} payload.requested_date - Calendar date in Europe/London (YYYY-MM-DD); a slot after midnight is on the next date
 * @param {string} payload.requested_time - Collection time (HH:mm) within STORE_HOURS, see config/storeHours.js
 * @param {Array<{product_id: string, variant_id: string, quantity: number, build?: {base_id: "flatbread"|"pita"|"bowl", pita_variant_id?: string, bowl_base_id?: string, main_id: string, addon_ids?: string[], sauce_ids?: string[]}}>} payload.items
 *   Never send prices. `build` is required on build-your-meal products and forbidden on every other
 *   product; omit `pita_variant_id` / `bowl_base_id` when they don't apply (null fails validation).
 * @returns {Promise<{
 *   order: any,
 *   order_id: string,
 *   order_kind: "today"|"scheduled",
 *   fulfillment_type: "pickup"|"delivery",
 *   location_id: string,
 *   operational_status: "created",
 *   requested_date: string,
 *   requested_time: string,
 *   next_step: "payment"|"await_acceptance",
 *   message: string
 * }>} Backend response
 */
export async function submitCheckoutStep1(payload) {
  return apiClient.post("/store/checkout/step-1", payload);
}

/**
 * Checks payment eligibility and fetches summary details for an order (Checkout Step 2 / Pay)
 *
 * @param {string} orderId - The Medusa order ID (e.g. order_01J...)
 * @returns {Promise<{
 *   order_id: string,
 *   display_id?: number,
 *   can_pay: boolean,
 *   status: "payable"|"awaiting_acceptance"|"already_paid"|"rejected"|"cancelled",
 *   operational_status: "created"|"accepted"|"placed"|"rejected"|"cancelled",
 *   order_kind: "today"|"scheduled",
 *   fulfillment_type: "pickup"|"delivery",
 *   location_id: string,
 *   requested_date: string,
 *   requested_time: string,
 *   customer_name: string,
 *   customer_phone: string,
 *   customer_email: string,
 *   total: number,
 *   currency_code: string,
 *   items: Array<import("../types/order").GuestOrderItem>,
 *   message: string
 * }>} Payment eligibility response
 */
export async function getPaymentEligibility(orderId) {
  return apiClient.get("/store/checkout/pay", {
    params: { order_id: orderId },
  });
}

/**
 * Confirms payment in Demo / POC mode for an order (Checkout Step 2 / Pay)
 *
 * @param {string} orderId - The Medusa order ID
 * @returns {Promise<{
 *   success: boolean,
 *   order_id: string,
 *   display_id?: number,
 *   operational_status: "placed",
 *   order_kind: "today"|"scheduled",
 *   fulfillment_type: "pickup"|"delivery",
 *   location_id: string,
 *   requested_date: string,
 *   requested_time: string,
 *   customer_email: string,
 *   customer_name: string,
 *   customer_phone: string,
 *   total: number,
 *   currency_code: string,
 *   paid_at: string,
 *   message: string,
 *   order: any
 * }>} Payment confirmation response
 */
export async function confirmPayment(orderId) {
  return apiClient.post("/store/checkout/pay", {
    order_id: orderId,
  });
}

export default {
  submitCheckoutStep1,
  getPaymentEligibility,
  confirmPayment,
};
