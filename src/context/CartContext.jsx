import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { calculateCartSubtotal } from "../utils/slotHelper";
import {
  MAX_PER_SKU,
  getCartLineKey,
  getLineUnitPrice,
  getVariantQuantity,
  normalizeAddonIds,
} from "../utils/cartLine";
import { trackAddToCart } from "../utils/analytics";
import {
  getExtraConflict,
  isAvailable,
  isBuildCategory,
  normalizeBuild,
  resolveBuild,
} from "../utils/mealBuilder";

// ── Storage Keys ───────────────────────────────────────────────────────────

const STORAGE_KEY = "sns_cart";
const LEGACY_STORAGE_KEY = "belqees_cart";

/**
 * Creates default empty cart state with valid initial date/time (see config/storeHours.js)
 * @returns {import("../utils/slotHelper").CartState}
 */
function createEmptyCart() {
  return {
    location_id: null,
    fulfillment_type: "pickup",
    items: [],
    order_notes: "",
  };
}

// ── Persistence helpers ────────────────────────────────────────────────────

function loadCart() {
  const fallbackEmpty = createEmptyCart();
  try {
    const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!saved) return fallbackEmpty;
    const parsed = JSON.parse(saved);

    return {
      ...fallbackEmpty,
      ...parsed,
      fulfillment_type: "pickup",
      order_notes: typeof parsed.order_notes === "string" ? parsed.order_notes : "",
      items: Array.isArray(parsed.items)
        ? parsed.items.map(item => ({ ...item, line_key: getCartLineKey(item) }))
        : [],
    };
  } catch {
    return fallbackEmpty;
  }
}

function persistCart(cart) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore QuotaExceededError
  }
}

// ── Reducer ────────────────────────────────────────────────────────────────

function cartReducer(cart, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const { item } = action;
      const lineKey = getCartLineKey(item);
      const existing = cart.items.find(i => getCartLineKey(i) === lineKey);
      if (existing) {
        return {
          ...cart,
          items: cart.items.map(i =>
            getCartLineKey(i) === lineKey ? { ...i, quantity: i.quantity + item.quantity } : i
          ),
        };
      }
      return { ...cart, items: [...cart.items, { ...item, line_key: lineKey }] };
    }

    case "UPDATE_QUANTITY": {
      const { lineKey, quantity } = action;
      if (quantity < 1) {
        return { ...cart, items: cart.items.filter(i => getCartLineKey(i) !== lineKey) };
      }
      return {
        ...cart,
        items: cart.items.map(i => (getCartLineKey(i) === lineKey ? { ...i, quantity } : i)),
      };
    }

    case "REMOVE_ITEM":
      return { ...cart, items: cart.items.filter(i => getCartLineKey(i) !== action.lineKey) };

    case "STRIP_ADDONS": {
      // action.keep: line key -> the add-on ids the menu still offers on that line
      const { keep } = action;
      const merged = [];
      cart.items.forEach(item => {
        const oldKey = getCartLineKey(item);
        let next = item;
        if (keep.has(oldKey)) {
          const keepIds = new Set(keep.get(oldKey));
          const addons = (item.addons || []).filter(a => keepIds.has(a.variant_id));
          const basePrice = item.base_price ?? item.unit_price;
          // eslint-disable-next-line no-unused-vars
          const { line_key, ...rest } = item;
          next = {
            ...rest,
            addon_variant_ids: normalizeAddonIds(addons.map(a => a.variant_id)),
            addons,
            base_price: basePrice,
            unit_price: getLineUnitPrice(basePrice, addons),
          };
          next.line_key = getCartLineKey(next);
        }
        // Taking add-ons off can make two lines match: checkout refuses that, so merge them
        const same = merged.find(i => getCartLineKey(i) === getCartLineKey(next));
        if (same) {
          same.quantity += next.quantity;
        } else {
          merged.push({ ...next });
        }
      });
      return { ...cart, items: merged };
    }

    case "REMOVE_UNAVAILABLE": {
      const unavailSet = new Set(action.unavailableLineKeys || []);
      return {
        ...cart,
        items: cart.items.filter(i => !unavailSet.has(getCartLineKey(i))),
      };
    }

    case "SET_LOCATION_ID": {
      const isLocationChanged =
        Boolean(cart.location_id) &&
        Boolean(action.locationId) &&
        cart.location_id !== action.locationId;

      if (isLocationChanged && action.clearIfChanged) {
        return {
          ...cart,
          location_id: action.locationId,
          items: [],
        };
      }
      return { ...cart, location_id: action.locationId };
    }

    case "SET_FULFILLMENT_TYPE":
      return {
        ...cart,
        fulfillment_type: action.fulfillmentType === "pickup" ? "pickup" : "delivery",
      };

    case "SET_ORDER_NOTES":
      return { ...cart, order_notes: action.orderNotes || "" };

    case "CLEAR":
      return createEmptyCart();

    default:
      return cart;
  }
}

// ── Context ────────────────────────────────────────────────────────────────

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, loadCart);
  const [isOpen, setIsOpen] = useState(false);
  const [unavailableLineKeys, setUnavailableLineKeys] = useState([]);
  // Titles of add-ons taken off cart lines because the menu no longer offers them
  const [removedAddonTitles, setRemovedAddonTitles] = useState([]);

  // Persist on every cart change
  useEffect(() => {
    persistCart(cart);
  }, [cart]);

  // Derive effective unavailable line keys based on current cart items
  const effectiveUnavailableLineKeys = useMemo(() => {
    if (!unavailableLineKeys.length) return [];
    const currentLineKeys = new Set(cart.items.map(i => getCartLineKey(i)));
    return unavailableLineKeys.filter(key => currentLineKeys.has(key));
  }, [cart.items, unavailableLineKeys]);

  // ── Mutations (all synchronous — no API calls) ─────────────────────────

  /**
   * Set the active location id for the cart
   * @param {string} locationId
   * @param {boolean} [clearIfChanged=false]
   */
  const setCartLocationId = useCallback((locationId, clearIfChanged = false) => {
    dispatch({ type: "SET_LOCATION_ID", locationId, clearIfChanged });
  }, []);

  /**
   * Set fulfillment type: "pickup" or "delivery"
   * @param {"pickup" | "delivery"} fulfillmentType
   */
  const setFulfillmentType = useCallback(fulfillmentType => {
    dispatch({ type: "SET_FULFILLMENT_TYPE", fulfillmentType });
  }, []);

  const cartItemsRef = useRef(cart.items);
  useEffect(() => {
    cartItemsRef.current = cart.items;
  }, [cart.items]);

  /**
   * Sync cart items with the latest menu availability for the selected location.
   * A line is unavailable when its product is missing or unavailable, when a build-your-meal
   * dish has no build (saved before the builder), or when any build choice is unavailable.
   * @param {{ categories?: Array<object>, meal_builder?: object | null }} menu - GET /store/menu response
   */
  const syncMenuAvailability = useCallback(menu => {
    if (!Array.isArray(menu?.categories)) return;

    const menuItemsMap = new Map();
    menu.categories.forEach(cat => {
      (cat.items || []).forEach(item => {
        const entry = { item, isBuildDish: isBuildCategory(cat) };
        if (item.variant_id) menuItemsMap.set(item.variant_id, entry);
        if (item.id) menuItemsMap.set(item.id, entry);
        // Each SKU (e.g. a milkshake flavour) has its own stock: a line is checked against its SKU
        (item.skus || []).forEach(sku => {
          menuItemsMap.set(sku.variant_id, {
            item: { ...item, variant_id: sku.variant_id, available: sku.available },
            isBuildDish: false,
            addonsAvailable: sku.addons_available === true,
          });
        });
      });
    });

    function isLineAvailable(cartItem) {
      const entry = menuItemsMap.get(cartItem.variant_id) || menuItemsMap.get(cartItem.product_id);
      if (!entry || !isAvailable(entry.item)) return false;
      if (!entry.isBuildDish) return !cartItem.build;
      if (!cartItem.build) return false;
      const resolved = resolveBuild(menu, cartItem.build);
      return resolved.orderable && resolved.product?.variant_id === cartItem.variant_id;
    }

    // Add-ons the menu no longer offers come off their line: the add-on is switched off (not in
    // `addons`), or the SKU no longer allows add-ons. The guest is told, to check the bag.
    const offeredAddons = new Set((menu.addons || []).map(a => a.variant_id));
    const keep = new Map();
    const removedTitles = [];
    cartItemsRef.current.forEach(cartItem => {
      const ids = normalizeAddonIds(cartItem.addon_variant_ids);
      if (!ids.length) return;
      const entry = menuItemsMap.get(cartItem.variant_id);
      if (!entry) return; // the whole line is unavailable, flagged below
      const keepIds = entry.addonsAvailable ? ids.filter(id => offeredAddons.has(id)) : [];
      if (keepIds.length === ids.length) return;
      keep.set(getCartLineKey(cartItem), keepIds);
      (cartItem.addons || [])
        .filter(a => !keepIds.includes(a.variant_id))
        .forEach(a => removedTitles.push(a.title));
    });
    if (keep.size) {
      dispatch({ type: "STRIP_ADDONS", keep });
      setRemovedAddonTitles(prev => [...new Set([...prev, ...removedTitles])]);
    }

    const unavailable = cartItemsRef.current
      .filter(cartItem => !isLineAvailable(cartItem))
      .map(cartItem => {
        if (!keep.has(getCartLineKey(cartItem))) return getCartLineKey(cartItem);
        // The line was re-keyed when its add-ons came off
        const ids = keep.get(getCartLineKey(cartItem));
        return getCartLineKey({ variant_id: cartItem.variant_id, addon_variant_ids: ids });
      });

    setUnavailableLineKeys(unavailable);
  }, []);

  const dismissRemovedAddons = useCallback(() => setRemovedAddonTitles([]), []);

  /**
   * Add a menu item (with any add-ons) or a composed build to the cart.
   * `unit_price` is the SKU's price; the add-ons' prices are added to it for the line.
   * Refuses an extra that would be both inside a build and its own line, and more than
   * MAX_PER_SKU of one SKU across its lines.
   * `quantity` defaults to 1.
   * @param {{ product_id: string, variant_id: string, handle?: string, title: string, unit_price: number, quantity?: number, addons?: Array<{ variant_id: string, title: string, price: number }>, nutrition?: object | null, total_grams?: number | null, build?: object, selections?: object }} item
   * @returns {{ ok: true } | { ok: false, conflict: { kind: string, extraName?: string, dishTitle: string } }}
   */
  const addToCart = useCallback(item => {
    const build = normalizeBuild(item.build);
    const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
    const addons = build
      ? []
      : [...(item.addons || [])].sort((a, b) => a.title.localeCompare(b.title, "en-GB"));
    const lineItem = {
      product_id: item.product_id,
      variant_id: item.variant_id,
      handle: item.handle || null,
      title: item.title,
      base_price: item.unit_price,
      unit_price: getLineUnitPrice(item.unit_price, addons),
      nutrition: item.nutrition || null,
      total_grams: item.total_grams ?? null,
      quantity,
      ...(addons.length
        ? {
            addon_variant_ids: normalizeAddonIds(addons.map(a => a.variant_id)),
            addons: addons.map(({ variant_id, title, price }) => ({ variant_id, title, price })),
          }
        : {}),
      ...(build ? { build, selections: item.selections || null } : {}),
    };

    if (getVariantQuantity(cartItemsRef.current, lineItem.variant_id) + quantity > MAX_PER_SKU) {
      return { ok: false, conflict: { kind: "max_quantity", dishTitle: item.title } };
    }

    const conflict = getExtraConflict(cartItemsRef.current, lineItem);
    if (conflict) {
      return { ok: false, conflict };
    }

    lineItem.line_key = getCartLineKey(lineItem);
    dispatch({
      type: "ADD_ITEM",
      item: lineItem,
    });
    trackAddToCart(lineItem);
    return { ok: true };
  }, []);

  /**
   * Update quantity for a cart line. quantity < 1 → removes item.
   * Disallows increasing quantity if item is unavailable.
   * @param {string} lineKey
   * @param {number} quantity
   */
  const updateQuantity = useCallback(
    (lineKey, quantity) => {
      const currentItem = cart.items.find(i => getCartLineKey(i) === lineKey);
      if (
        currentItem &&
        quantity > currentItem.quantity &&
        (effectiveUnavailableLineKeys.includes(lineKey) ||
          getVariantQuantity(cart.items, currentItem.variant_id, lineKey) + quantity > MAX_PER_SKU)
      ) {
        return;
      }
      dispatch({ type: "UPDATE_QUANTITY", lineKey, quantity });
    },
    [cart.items, effectiveUnavailableLineKeys]
  );

  /**
   * Remove an item from the cart by line key.
   * @param {string} lineKey
   */
  const removeFromCart = useCallback(lineKey => {
    dispatch({ type: "REMOVE_ITEM", lineKey });
    setUnavailableLineKeys(prev => prev.filter(key => key !== lineKey));
  }, []);

  /**
   * Remove all unavailable items from the cart at once.
   */
  const removeUnavailableItems = useCallback(() => {
    dispatch({ type: "REMOVE_UNAVAILABLE", unavailableLineKeys: effectiveUnavailableLineKeys });
    setUnavailableLineKeys([]);
  }, [effectiveUnavailableLineKeys]);

  /**
   * Set order notes instructions
   * @param {string} orderNotes
   */
  const setOrderNotes = useCallback(orderNotes => {
    dispatch({ type: "SET_ORDER_NOTES", orderNotes });
  }, []);

  /**
   * Clear the cart completely (call after successful checkout).
   */
  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR" });
    setUnavailableLineKeys([]);
    setRemovedAddonTitles([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  // ── Derived values ───────────────────────────────────────────────────────

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  const subtotal = calculateCartSubtotal(cart.items);

  const hasUnavailableItems = effectiveUnavailableLineKeys.length > 0;

  // ── Drawer controls ──────────────────────────────────────────────────────

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount,
        subtotal,
        isOpen,
        openCart,
        closeCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        removeUnavailableItems,
        unavailableLineKeys: effectiveUnavailableLineKeys,
        hasUnavailableItems,
        syncMenuAvailability,
        removedAddonTitles,
        dismissRemovedAddons,
        canIncrease: lineKey => {
          const line = cart.items.find(i => getCartLineKey(i) === lineKey);
          return Boolean(line) && getVariantQuantity(cart.items, line.variant_id) < MAX_PER_SKU;
        },
        setCartLocationId,
        setFulfillmentType,
        setOrderNotes,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

export default CartProvider;
