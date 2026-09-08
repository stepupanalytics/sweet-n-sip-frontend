import apiClient from "./apiClient";

/**
 * Automatically tracks the latest order for the current guest session (using cookies)
 * or queries by optional order_id, email, or phone.
 *
 * Endpoint: GET /store/orders/track
 *
 * @param {Object} [params]
 * @param {string} [params.order_id] - e.g. "order_01J..."
 * @param {string} [params.email] - e.g. "customer@example.com"
 * @param {string} [params.phone] - e.g. "+31612345678"
 * @returns {Promise<any>} Full order tracking response
 */
export async function trackOrder(params = {}) {
  return apiClient.get("/store/orders/track", {
    params,
  });
}

/**
 * Looks up an order by customer email, phone, or order ID submitted via a lookup form.
 *
 * Endpoint: POST /store/orders/lookup
 *
 * @param {Object} payload
 * @param {string} [payload.email]
 * @param {string} [payload.phone]
 * @param {string} [payload.order_id]
 * @returns {Promise<any>} Order tracking response
 */
export async function lookupOrder(payload) {
  return apiClient.post("/store/orders/lookup", payload);
}

/**
 * Lists guest orders (active by default, or all).
 * Reads session cookies automatically or query parameters (email, phone, status).
 *
 * Endpoint: GET /store/orders
 *
 * @param {Object} [params]
 * @param {string} [params.email]
 * @param {string} [params.phone]
 * @param {"active" | "all"} [params.status="active"]
 * @returns {Promise<{ orders: Array<any>, count: number, filter: string }>}
 */
export async function getActiveOrders(params = { status: "active" }) {
  return apiClient.get("/store/orders", {
    params,
  });
}

/**
 * Lists guest orders via POST body (for email/phone search forms).
 *
 * Endpoint: POST /store/orders
 *
 * @param {Object} payload
 * @param {string} [payload.email]
 * @param {string} [payload.phone]
 * @param {"active" | "all"} [payload.status="active"]
 * @returns {Promise<{ orders: Array<any>, count: number, filter: string }>}
 */
export async function searchActiveOrders(payload = { status: "active" }) {
  return apiClient.post("/store/orders", payload);
}

/**
 * Direct order tracking by Medusa order ID.
 *
 * Endpoint: GET /store/orders/:id
 *
 * @param {string} orderId
 * @returns {Promise<any>} Order tracking response
 */
export async function getOrderById(orderId) {
  return apiClient.get(`/store/orders/${encodeURIComponent(orderId)}`);
}

export default {
  trackOrder,
  lookupOrder,
  getActiveOrders,
  searchActiveOrders,
  getOrderById,
};
