import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { getStoreMenu, normalizeLocale } from "../services/menuService";

export function useMenu() {
  const { i18n } = useTranslation();
  const currentLocale = normalizeLocale(i18n.language);

  const [menuData, setMenuData] = useState({ locale: currentLocale, categories: [] });
  const [activeCategoryId, setActiveCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMenu = useCallback(async (localeToFetch, isCurrent = () => true) => {
    setLoading(true);
    setError(null);
    try {
      const data = await getStoreMenu(localeToFetch);
      if (!isCurrent()) return;
      const categories = Array.isArray(data?.categories) ? data.categories : [];
      setMenuData({
        locale: data?.locale || localeToFetch,
        categories,
      });

      // Maintain or set active category
      setActiveCategoryId(prevId => {
        if (!categories.length) return "";
        const exists = categories.find(c => c.id === prevId || c.handle === prevId);
        if (exists) return exists.id;
        return categories[0]?.id || "";
      });
    } catch (err) {
      if (!isCurrent()) return;
      console.error("Failed to fetch menu:", err);
      setError(err);
    } finally {
      if (isCurrent()) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let isSubscribed = true;
    fetchMenu(currentLocale, () => isSubscribed);

    return () => {
      isSubscribed = false;
    };
  }, [currentLocale, fetchMenu]);

  const categories = useMemo(() => menuData.categories || [], [menuData.categories]);

  const selectedCategoryTab = useMemo(() => {
    if (!categories.length) return null;
    return (
      categories.find(c => c.id === activeCategoryId || c.handle === activeCategoryId) ||
      categories[0] ||
      null
    );
  }, [categories, activeCategoryId]);

  const reload = useCallback(() => {
    fetchMenu(currentLocale);
  }, [fetchMenu, currentLocale]);

  return {
    categories,
    activeCategoryId,
    setActiveCategoryId,
    selectedCategoryTab,
    loading,
    error,
    reload,
    locale: menuData.locale,
  };
}

export default useMenu;
