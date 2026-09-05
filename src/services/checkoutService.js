import apiClient from "./apiClient";

/**
 * Submits checkout step 1 details:
 * Guest contact details, delivery address, order scheduling type, and cart items.
 *
 * @param {Object} payload
 * @param {string} payload.name - Customer's full name
 * @param {string} payload.email - Customer's email
 * @param {string} payload.phone - Customer's phone
 * @param {string} payload.address - Single address string (street and house number)
 * @param {string} payload.postal_code - Postal / ZIP code
 * @param {string} [payload.order_notes] - Optional delivery / kitchen notes
 * @param {"immediate"|"scheduled"} payload.order_kind - Order kind
 * @param {string} [payload.requested_date] - Required if order_kind is "scheduled" (YYYY-MM-DD)
 * @param {string} [payload.requested_time] - Required if order_kind is "scheduled" (HH:mm)
 * @param {Array<{product_id: string, variant_id: string, quantity: number}>} payload.items
 * @returns {Promise<Object>} Backend response with order and next_step
 */
export async function submitCheckoutStep1(payload) {
  return apiClient.post("/store/checkout/step-1", payload);
}

export default {
  submitCheckoutStep1,
};
