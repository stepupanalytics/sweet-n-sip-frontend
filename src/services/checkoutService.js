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
 * @param {string} payload.requested_date - Date in Europe/Amsterdam (YYYY-MM-DD)
 * @param {string} payload.requested_time - 15-min interval time between 11:30 and 21:30 (HH:mm)
 * @param {Array<{product_id: string, variant_id: string, quantity: number}>} payload.items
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

export default {
  submitCheckoutStep1,
};
