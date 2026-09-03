import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getStoreMenu } from "../services/menuService";

export function useMenu() {
  const { i18n } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [activeCategoryId, setActiveCategoryId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const isMounted = useRef(true);

  const fetchMenu = useCallback(
    async (isBackground = false) => {
      if (!isBackground) {
        setLoading(true);
        setError(null);
      }
      try {
        const data = await getStoreMenu(i18n.language);
        if (!isMounted.current) return;

        const rawCats = data?.categories || [];
        const cats = rawCats.map(cat => ({
          ...cat,
          items: (cat.items || []).map(item => ({
            ...item,
            available: item.available !== false,
          })),
        }));

        setCategories(cats);
        setActiveCategoryId(prev => {
          const found = cats.find(c => c.id === prev || c.handle === prev);
          return found ? found.id : cats[0]?.id || "";
        });

        if (isBackground) {
          setError(null);
        }
      } catch (err) {
        console.error("Failed to fetch menu:", err);
        if (!isBackground) {
          setError(err);
        }
      } finally {
        if (!isBackground && isMounted.current) {
          setLoading(false);
        }
      }
    },
    [i18n.language]
  );

  useEffect(() => {
    isMounted.current = true;
    fetchMenu(false);
    return () => {
      isMounted.current = false;
    };
  }, [fetchMenu]);

  // Window focus & visibility change revalidation for real-time availability updates
  const lastFocusFetchRef = useRef(0);
  useEffect(() => {
    const handleFocusOrVisible = () => {
      const now = Date.now();
      if (document.visibilityState === "visible" && now - lastFocusFetchRef.current > 4000) {
        lastFocusFetchRef.current = now;
        fetchMenu(true);
      }
    };

    window.addEventListener("focus", handleFocusOrVisible);
    document.addEventListener("visibilitychange", handleFocusOrVisible);

    return () => {
      window.removeEventListener("focus", handleFocusOrVisible);
      document.removeEventListener("visibilitychange", handleFocusOrVisible);
    };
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
    reload: () => fetchMenu(false),
    refetch: () => fetchMenu(true),
  };
}

export default useMenu;
