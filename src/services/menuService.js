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
 * Fetch the menu scoped to a specific location and locale.
 * Endpoint: GET /store/menu?location_id=<locationId>&locale=<locale>
 * @param {string} locationId - Required stock location ID
 * @param {string} [locale="en"] - "en" or "nl"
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
