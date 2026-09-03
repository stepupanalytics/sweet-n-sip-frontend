import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getStoreMenu } from "../services/menuService";

export function useMenu() {
  const { i18n } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [activeCategoryId, setActiveCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getStoreMenu(i18n.language);
      const cats = data?.categories || [];
      setCategories(cats);
      setActiveCategoryId(prev => {
        const found = cats.find(c => c.id === prev || c.handle === prev);
        return found ? found.id : cats[0]?.id || "";
      });
    } catch (err) {
      console.error("Failed to fetch menu:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [i18n.language]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  const selectedCategoryTab =
    categories.find(c => c.id === activeCategoryId || c.handle === activeCategoryId) ||
    categories[0] ||
    null;

  return {
    categories,
    activeCategoryId,
    setActiveCategoryId,
    selectedCategoryTab,
    loading,
    error,
    reload: fetchMenu,
  };
}

export default useMenu;
