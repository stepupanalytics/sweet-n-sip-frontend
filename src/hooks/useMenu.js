import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getStoreLocations, getStoreMenu } from "../services/menuService";
import { useCart } from "../context/CartContext";
import { FALLBACK_LOCATION, getFallbackMenu } from "../data/fallbackMenu";

const LOCATION_STORAGE_KEY = "sns_selected_location";
const FALLBACK_STORAGE_KEY = "belqees_selected_location";

function getSavedLocation() {
  try {
    const saved =
      localStorage.getItem(LOCATION_STORAGE_KEY) || localStorage.getItem(FALLBACK_STORAGE_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

function saveLocation(location) {
  try {
    if (location) {
      localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
    } else {
      localStorage.removeItem(LOCATION_STORAGE_KEY);
      localStorage.removeItem(FALLBACK_STORAGE_KEY);
    }
  } catch {
    // ignore QuotaExceededError
  }
}

export function useMenu() {
  const { i18n } = useTranslation();
  const { syncMenuAvailability, setCartLocationId } = useCart();

  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocationState] = useState(() => getSavedLocation());
  const [locationsLoading, setLocationsLoading] = useState(true);
  const [locationsError, setLocationsError] = useState(null);

  const [menu, setMenu] = useState(null);
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // True while the menu shows the print-menu data because the API is unset or unreachable
  const [usingFallback, setUsingFallback] = useState(false);

  const isMounted = useRef(true);

  // ── Fetch Locations ──────────────────────────────────────────────────────────
  const fetchLocationsList = useCallback(async () => {
    setLocationsLoading(true);
    setLocationsError(null);
    try {
      const data = await getStoreLocations();
      if (!isMounted.current) return [];

      const locList = Array.isArray(data?.locations) ? data.locations : [];
      setLocations(locList);
      setUsingFallback(false);

      if (locList.length > 0) {
        setSelectedLocationState(prev => {
          // If we had a saved/previous location, ensure it still exists in the active list
          const existing = prev
            ? locList.find(l => l.id === prev.id || l.slug === prev.slug)
            : null;
          const chosen = existing || locList[0];
          saveLocation(chosen);
          if (chosen?.id) {
            setCartLocationId(chosen.id);
          }
          return chosen;
        });
      }

      return locList;
    } catch (err) {
      if (!isMounted.current) return [];
      if (err?.offline) {
        // No backend configured or reachable: show the print menu instead of an error
        if (err.type !== "api_not_configured") console.warn("Menu API unreachable, showing print menu:", err.message);
        setLocations([FALLBACK_LOCATION]);
        setSelectedLocationState(FALLBACK_LOCATION);
        setUsingFallback(true);
        return [FALLBACK_LOCATION];
      }
      console.error("Failed to fetch locations:", err);
      setLocationsError(err);
      return [];
    } finally {
      if (isMounted.current) {
        setLocationsLoading(false);
      }
    }
  }, [setCartLocationId]);

  // Fetch locations on mount
  useEffect(() => {
    isMounted.current = true;
    fetchLocationsList();
    return () => {
      isMounted.current = false;
    };
  }, [fetchLocationsList]);

  const syncMenuAvailabilityRef = useRef(syncMenuAvailability);
  useEffect(() => {
    syncMenuAvailabilityRef.current = syncMenuAvailability;
  }, [syncMenuAvailability]);

  // ── Fetch Menu for Selected Location ─────────────────────────────────────────
  const fetchMenu = useCallback(
    async (isBackground = false) => {
      if (!selectedLocation?.id) return;

      const showFallback = () => {
        const fallbackMenu = getFallbackMenu();
        setMenu(fallbackMenu);
        setUsingFallback(true);
        setError(null);
        setActiveCategoryId(prev => {
          const found = fallbackMenu.categories.find(c => c.handle === prev);
          return found ? found.handle : fallbackMenu.categories[0].handle;
        });
        setLoading(false);
      };

      if (selectedLocation.fallback) {
        showFallback();
        return;
      }

      if (!isBackground) {
        setLoading(true);
        setError(null);
      }

      try {
        const data = await getStoreMenu(selectedLocation.id, i18n.language);
        if (!isMounted.current) return;

        const cats = (data?.categories || []).map(cat => ({
          ...cat,
          items: (cat.items || []).map(item => ({
            ...item,
            available: item.available !== false,
          })),
        }));
        const nextMenu = { ...data, categories: cats };

        setMenu(nextMenu);
        setUsingFallback(false);
        syncMenuAvailabilityRef.current?.(nextMenu);
        setActiveCategoryId(prev => {
          const found = cats.find(c => c.handle === prev);
          return found ? found.handle : cats[0]?.handle || null;
        });

        if (isBackground) {
          setError(null);
        }
      } catch (err) {
        if (!isMounted.current) return;

        if (err?.offline) {
          if (err.type !== "api_not_configured") console.warn("Menu API unreachable, showing print menu:", err.message);
          if (!isBackground) showFallback();
          return;
        }
        console.error("Failed to fetch menu:", err);

        // 404 recovery: Stale location ID (e.g. database re-seeded)
        if (err?.status === 404) {
          console.warn(
            "Location ID not found (404). Clearing saved location and reloading locations..."
          );
          saveLocation(null);
          const freshLocations = await fetchLocationsList();
          if (freshLocations.length > 0) {
            const fallback = freshLocations[0];
            setSelectedLocationState(fallback);
            saveLocation(fallback);
            if (fallback?.id) {
              setCartLocationId(fallback.id);
            }
          }
          return;
        }

        if (!isBackground) {
          setError(err);
        }
      } finally {
        if (!isBackground && isMounted.current) {
          setLoading(false);
        }
      }
    },
    [selectedLocation?.id, selectedLocation?.fallback, i18n.language, fetchLocationsList, setCartLocationId]
  );

  const fetchMenuRef = useRef(fetchMenu);
  useEffect(() => {
    fetchMenuRef.current = fetchMenu;
  }, [fetchMenu]);

  // Trigger menu fetch strictly when location or language changes
  useEffect(() => {
    if (selectedLocation?.id) {
      fetchMenuRef.current?.(false);
    }
  }, [selectedLocation?.id, i18n.language]);

  // ── Window Focus & Visibility Change Revalidation ─────────────────────────────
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

  // ── Location Change Handler ──────────────────────────────────────────────────
  const changeLocation = useCallback(
    newLocation => {
      if (!newLocation) return;
      const target =
        typeof newLocation === "string"
          ? locations.find(l => l.id === newLocation || l.slug === newLocation)
          : newLocation;

      if (!target || target.id === selectedLocation?.id) return;

      setSelectedLocationState(target);
      saveLocation(target);
      if (target?.id) {
        // Empty the cart when switching locations
        setCartLocationId(target.id, true);
      }
    },
    [locations, selectedLocation?.id, setCartLocationId]
  );

  const categories = menu?.categories || [];
  const selectedCategoryTab =
    categories.find(c => c.handle === activeCategoryId) || categories[0] || null;

  // 503: the backend menu has not been imported yet
  const menuUnavailable = Boolean(
    !locationsError && (error?.status === 503 || error?.type === "menu_unavailable")
  );

  return {
    locations,
    selectedLocation,
    locationsLoading,
    locationsError,
    changeLocation,
    refreshLocations: fetchLocationsList,
    menu,
    categories,
    mealBuilder: menu?.meal_builder || null,
    dietTagLegend: menu?.diet_tag_legend || null,
    menuInfo: menu?.info || null,
    activeCategoryId,
    setActiveCategoryId,
    selectedCategoryTab,
    loading: loading || locationsLoading,
    error: error || locationsError,
    menuUnavailable,
    usingFallback,
    reload: () => {
      if (locationsError || usingFallback) {
        fetchLocationsList();
      } else {
        fetchMenu(false);
      }
    },
    refetch: () => fetchMenu(true),
  };
}

export default useMenu;
