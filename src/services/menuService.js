import apiClient from "./apiClient";

export async function getStoreMenu(locale = "en") {
  const normalizedLocale = locale?.startsWith("nl") ? "nl" : "en";
  return apiClient.get("/store/menu", {
    params: { locale: normalizedLocale },
  });
}

export default {
  getStoreMenu,
};
