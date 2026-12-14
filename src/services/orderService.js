import apiClient from "./apiClient";

// Contract: sweet-n-sip-backend/docs/api-reference/order-lookup.md

/**
 * Looks up a customer's orders from the last 24 hours by email.
 *
 * Endpoint: POST /store/orders/lookup
 * The backend accepts only `{ email }` and refuses any other field.
 *
 * @param {string} email
 * @returns {Promise<{ orders: import("../types/order").LookupOrder[] }>}
 */
export async function lookupOrdersByEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  return apiClient.post("/store/orders/lookup", { email: normalized });
}

export default {
  lookupOrdersByEmail,
};
