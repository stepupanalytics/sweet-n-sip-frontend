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
 * @typedef {import("../utils/nutrition").Nutrition} Nutrition
 */

/**
 * @typedef {Object} StoreMenuItem
 * @property {string} id - product_id to send at checkout
 * @property {string} handle - e.g. "flatbread-falafel", "coca-cola", "feta"
 * @property {string} variant_id - variant_id to send at checkout
 * @property {string} name
 * @property {string} description
 * @property {number} price - EUR as stored, e.g. 19.95 — never divide by 100
 * @property {string} currency_code - "eur"
 * @property {boolean} available - Computed for the requested location_id
 * @property {string|null} category - Display label, e.g. "Flatbreads"
 * @property {Nutrition|null} nutrition - Per portion. null means no per-portion data.
 * @property {Nutrition|null} nutrition_per_100
 * @property {number|null} total_grams
 * @property {string[]|null} diet - Keys into diet_tag_legend
 * @property {string[]|null} faith
 * @property {string[]|null} allergens
 * @property {string[]|null} tags
 */

/**
 * @typedef {Object} StoreMenuCategory
 * @property {string} id
 * @property {"build-your-meal"|"mezzes"|"soup"|"desserts"|"drinks"|"add-ons"} handle - Use for logic
 * @property {string} name - Display only
 * @property {StoreMenuItem[]} items
 */

/**
 * @typedef {Object} StoreMenuResponse
 * @property {string} location_id
 * @property {string} location_slug - "west" | "de-pijp" | "zuidas"
 * @property {"en"|"nl"} locale
 * @property {StoreMenuCategory[]} categories - In rank order
 * @property {{ dietary_note: string, dietary_contact_note: string }|null} info
 * @property {Record<string, { id: string, kind: "diet"|"faith"|"allergen" }>|null} diet_tag_legend
 * @property {object|null} meal_builder - "Build your own" recipe book; see utils/mealBuilder.js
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
