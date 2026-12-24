import apiClient from "./apiClient";

const DEVICE_ID_KEY = "sns_device_id";
const ACTIVE_CHECKOUT_KEY = "sns_active_checkout";
const LOOKUP_EMAIL_KEY = "sns_lookup_email";

function generateUuid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, char => {
    const rand = (Math.random() * 16) | 0;
    const value = char === "x" ? rand : (rand & 0x3) | 0x8;
    return value.toString(16);
  });
}

/**
 * Returns a persistent random device ID (16-128 chars) sent as `x-device-id`
 * on checkout requests.
 */
export function getDeviceId() {
  try {
    const existing = localStorage.getItem(DEVICE_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{16,128}$/.test(existing)) {
      return existing;
    }
    const created = generateUuid();
    localStorage.setItem(DEVICE_ID_KEY, created);
    return created;
  } catch {
    return generateUuid();
  }
}

export function saveActiveCheckout(session) {
  try {
    sessionStorage.setItem(ACTIVE_CHECKOUT_KEY, JSON.stringify(session));
  } catch {
    // ignore storage failures
  }
}

export function loadActiveCheckout(cartId) {
  try {
    const raw = sessionStorage.getItem(ACTIVE_CHECKOUT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (cartId && parsed?.cart_id && parsed.cart_id !== cartId) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearActiveCheckout() {
  try {
    sessionStorage.removeItem(ACTIVE_CHECKOUT_KEY);
  } catch {
    // ignore
  }
}

export function saveLookupEmail(email) {
  if (!email) return;
  try {
    sessionStorage.setItem(LOOKUP_EMAIL_KEY, String(email).trim().toLowerCase());
  } catch {
    // ignore
  }
}

export function getLookupEmail() {
  try {
    return sessionStorage.getItem(LOOKUP_EMAIL_KEY) || "";
  } catch {
    return "";
  }
}

/**
 * Creates a Medusa cart, holds stock for 12 minutes, and starts the payment session.
 *
 * Endpoint: POST /store/checkout
 *
 * @param {{
 *   name: string,
 *   email: string,
 *   phone: string,
 *   vehicle_number: string,
 *   items: Array<{ variant_id: string, quantity: number, addon_variant_ids?: string[] }>
 * }} payload
 * A line is one SKU with one set of add-ons (`addon_variant_ids`, from the menu's `addons`).
 * The same SKU can be on several lines only with different add-ons, and 20 at most across them.
 * @returns {Promise<{ cart_id: string, client_secret: string | null, payment_window_ends_at: string }>}
 */
export async function submitCheckout(payload) {
  return apiClient.post("/store/checkout", payload, {
    headers: {
      "x-device-id": getDeviceId(),
    },
    // Checkout does a lot of work (cart, stock hold, Stripe PaymentIntent); avoid short aborts.
    timeoutMs: 60000,
  });
}

/**
 * Fetches Medusa's cart details (total, items, metadata, completion status).
 *
 * Endpoint: GET /store/carts/:id
 *
 * @param {string} cartId
 * @returns {Promise<{ cart: any }>}
 */
export async function getCart(cartId) {
  return apiClient.get(`/store/carts/${encodeURIComponent(cartId)}`);
}

/**
 * Completes the cart after payment succeeds, turning it into a placed order.
 *
 * Endpoint: POST /store/carts/:id/complete
 *
 * @param {string} cartId
 * @returns {Promise<{ type: "order", order: any } | { type: "cart", cart: any, error?: { message?: string, name?: string, type?: string } }>}
 */
export async function completeCart(cartId) {
  return apiClient.post(
    `/store/carts/${encodeURIComponent(cartId)}/complete`,
    {},
    // The customer has usually paid by now, so give the server time to create the order.
    { timeoutMs: 60000 }
  );
}

export default {
  getDeviceId,
  saveActiveCheckout,
  loadActiveCheckout,
  clearActiveCheckout,
  saveLookupEmail,
  getLookupEmail,
  submitCheckout,
  getCart,
  completeCart,
};
