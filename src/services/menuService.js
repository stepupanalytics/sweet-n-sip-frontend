import apiClient from "./apiClient";

/**
 * Normalizes language/locale string to supported backend locales ('en' | 'nl').
 * Defaults to 'en' if unsupported or missing.
 */
export function normalizeLocale(locale) {
  if (!locale) return "en";
  const lang = String(locale).toLowerCase().split("-")[0];
  return lang === "nl" ? "nl" : "en";
}

/**
 * Fetches the store menu from Medusa custom endpoint GET /store/menu
 * @param {string} [locale='en'] - UI language/locale ('en' | 'nl')
 * @returns {Promise<{ locale: string, categories: Array }>}
 */
export async function getStoreMenu(locale = "en") {
  const normalizedLocale = normalizeLocale(locale);
  return await apiClient.get("/store/menu", {
    params: { locale: normalizedLocale },
  });
}

const menuService = {
  getStoreMenu,
  normalizeLocale,
};

export default menuService;
