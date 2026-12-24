import { useCallback, useEffect, useRef, useState } from "react";
import { getStoreMenu } from "../services/menuService";
import { useCart } from "../context/CartContext";

// Stock changes through the day, so the menu is refetched when the tab comes back into view,
// at most this often
const REFETCH_ON_FOCUS_MS = 30000;

/**
 * Loads the menu from GET /store/menu. There is no static copy: when the API fails, `error` is
 * set and the page shows a retry.
 */
export function useMenu() {
  const { syncMenuAvailability } = useCart();

  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isMounted = useRef(true);
  const syncRef = useRef(syncMenuAvailability);
  useEffect(() => {
    syncRef.current = syncMenuAvailability;
  }, [syncMenuAvailability]);

  /** A background fetch keeps the menu on screen and never shows the loader or an error. */
  const fetchMenu = useCallback(async (isBackground = false) => {
    if (!isBackground) {
      setLoading(true);
      setError(null);
    }
    try {
      const nextMenu = await getStoreMenu();
      if (!isMounted.current) return;
      setMenu(nextMenu);
      setError(null);
      // Flag cart lines whose SKU has sold out since they were added
      syncRef.current?.(nextMenu);
    } catch (err) {
      if (!isMounted.current) return;
      console.error("Failed to fetch the menu:", err);
      if (!isBackground) setError(err);
    } finally {
      if (!isBackground && isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    fetchMenu(false);
    return () => {
      isMounted.current = false;
    };
  }, [fetchMenu]);

  const lastFocusFetchRef = useRef(Date.now());
  useEffect(() => {
    const handleFocusOrVisible = () => {
      const now = Date.now();
      if (document.visibilityState === "visible" && now - lastFocusFetchRef.current > REFETCH_ON_FOCUS_MS) {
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

  return {
    menu,
    categories: menu?.categories || [],
    addons: menu?.addons || [],
    mealBuilder: menu?.meal_builder || null,
    dietTagLegend: menu?.diet_tag_legend || null,
    menuInfo: menu?.info || null,
    loading,
    error,
    reload: () => fetchMenu(false),
    refetch: () => fetchMenu(true),
  };
}

export default useMenu;
