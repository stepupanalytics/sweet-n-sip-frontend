import apiClient from "./apiClient.js";

/**
 * Fetch all active restaurant stock locations.
 * Endpoint: GET /store/locations
 */
export async function getStoreLocations() {
  return apiClient.get("/store/locations");
}

export async function fetchLocations() {
  return getStoreLocations();
}

/**
 * @typedef {Object} StoreMenuItem
 * @property {string} id
 * @property {string} variant_id
 * @property {string} name
 * @property {string} description
 * @property {number} price - EUR as stored, e.g. 19.95 — never divide by 100
 * @property {string} currency_code - "eur"
 * @property {boolean} available - Computed for the requested location_id
 */

/**
 * @typedef {Object} StoreMenuCategory
 * @property {string} id
 * @property {string} handle
 * @property {string} name
 * @property {StoreMenuItem[]} items
 */

/**
 * @typedef {Object} StoreMenuResponse
 * @property {string} location_id
 * @property {string} location_slug - "west" | "de-pijp" | "zuidas"
 * @property {string} locale
 * @property {StoreMenuCategory[]} categories
 */

/**
 * Fetch the menu scoped to a specific location and locale.
 * Endpoint: GET /store/menu?location_id=<locationId>&locale=<locale>
 * @param {string} locationId - Required stock location ID
 * @param {string} [locale="en"] - "en" or "nl"
 * @returns {Promise<StoreMenuResponse>}
 */
export async function getStoreMenu(locationId, locale = "en") {
  if (!locationId) {
    throw new Error("locationId is required to fetch the menu");
  }
  const normalizedLocale = locale?.startsWith("nl") ? "nl" : "en";
  return apiClient.get("/store/menu", {
    params: {
      location_id: locationId,
      locale: normalizedLocale,
    },
  });
}

export async function fetchMenu(locationId, locale = "en") {
  return getStoreMenu(locationId, locale);
}

export default {
  getStoreLocations,
  fetchLocations,
  getStoreMenu,
  fetchMenu,
};
