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
import { calculateCartSubtotal, deriveOrderKind, getInitialSlotState } from "../utils/slotHelper";
import { getCartLineKey } from "../utils/cartLine";
import {
  BUILD_CATEGORY_HANDLE,
  getExtraConflict,
  isAvailable,
  normalizeBuild,
  resolveBuild,
} from "../utils/mealBuilder";

// ── Storage Keys ───────────────────────────────────────────────────────────

const STORAGE_KEY = "mima_cart";
const LEGACY_STORAGE_KEY = "belqees_cart";

/**
 * Creates default empty cart state with valid initial date/time in Europe/Amsterdam
 * @returns {import("../utils/slotHelper").CartState}
 */
function createEmptyCart() {
  const initialSlot = getInitialSlotState();
  return {
    location_id: null,
    fulfillment_type: "delivery", // "pickup" | "delivery"
    items: [],
    order_kind: initialSlot.order_kind, // "today" | "scheduled"
    requested_date: initialSlot.requested_date,
    requested_time: initialSlot.requested_time,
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

    // Normalize order_kind: replace legacy "immediate", "asap", or undefined
    const requestedDate = parsed.requested_date || fallbackEmpty.requested_date;
    const orderKind = deriveOrderKind(requestedDate);

    return {
      ...fallbackEmpty,
      ...parsed,
      fulfillment_type: parsed.fulfillment_type === "pickup" ? "pickup" : "delivery",
      order_kind: orderKind,
      requested_date: requestedDate,
      requested_time: parsed.requested_time || fallbackEmpty.requested_time,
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

    case "SET_SCHEDULE_SLOT": {
      const date = action.date || cart.requested_date;
      const time = action.time || cart.requested_time;
      const orderKind = deriveOrderKind(date);
      return {
        ...cart,
        requested_date: date,
        requested_time: time,
        order_kind: orderKind,
      };
    }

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
   * A line is unavailable when its product is missing or unavailable, when a build-your-own
   * dish has no build (saved before the builder), or when any build choice is unavailable.
   * @param {{ categories?: Array<object>, meal_builder?: object | null }} menu - GET /store/menu response
   */
  const syncMenuAvailability = useCallback(menu => {
    if (!Array.isArray(menu?.categories)) return;

    const menuItemsMap = new Map();
    menu.categories.forEach(cat => {
      (cat.items || []).forEach(item => {
        const entry = { item, isBuildDish: cat.handle === BUILD_CATEGORY_HANDLE };
        if (item.variant_id) menuItemsMap.set(item.variant_id, entry);
        if (item.id) menuItemsMap.set(item.id, entry);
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

    const unavailable = cartItemsRef.current
      .filter(cartItem => !isLineAvailable(cartItem))
      .map(cartItem => getCartLineKey(cartItem));

    setUnavailableLineKeys(unavailable);
  }, []);

  /**
   * Add a menu item or a composed build to the cart.
   * Refuses an extra that would be both inside a build and its own line.
   * @param {{ product_id: string, variant_id: string, handle?: string, title: string, unit_price: number, nutrition?: object | null, total_grams?: number | null, build?: object, selections?: object }} item
   * @returns {{ ok: true } | { ok: false, conflict: { kind: string, extraName: string, dishTitle: string } }}
   */
  const addToCart = useCallback(item => {
    const build = normalizeBuild(item.build);
    const lineItem = {
      product_id: item.product_id,
      variant_id: item.variant_id,
      handle: item.handle || null,
      title: item.title,
      unit_price: item.unit_price,
      nutrition: item.nutrition || null,
      total_grams: item.total_grams ?? null,
      quantity: 1,
      ...(build ? { build, selections: item.selections || null } : {}),
    };

    const conflict = getExtraConflict(cartItemsRef.current, lineItem);
    if (conflict) {
      return { ok: false, conflict };
    }

    lineItem.line_key = getCartLineKey(lineItem);
    dispatch({
      type: "ADD_ITEM",
      item: lineItem,
    });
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
        effectiveUnavailableLineKeys.includes(lineKey)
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
   * Save a date+time slot for the order.
   * Automatically infers order_kind ("today" | "scheduled").
   * @param {string} date  YYYY-MM-DD
   * @param {string} time  HH:mm
   */
  const setScheduleSlot = useCallback((date, time) => {
    dispatch({ type: "SET_SCHEDULE_SLOT", date, time });
  }, []);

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
        setCartLocationId,
        setFulfillmentType,
        setScheduleSlot,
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
