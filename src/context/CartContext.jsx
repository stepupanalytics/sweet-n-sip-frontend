import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";

// ── Constants ──────────────────────────────────────────────────────────────

const STORAGE_KEY = "belqees_cart";

const emptyCart = {
  items: [],
  location_id: null,
  order_kind: "immediate",
  // requested_date / requested_time only present when order_kind === "scheduled"
};

// ── Persistence helpers ────────────────────────────────────────────────────

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return emptyCart;
    const parsed = JSON.parse(saved);
    // Safety: ensure required shape
    return {
      ...emptyCart,
      ...parsed,
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return emptyCart;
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
      const existing = cart.items.find(i => i.variant_id === item.variant_id);
      if (existing) {
        return {
          ...cart,
          items: cart.items.map(i =>
            i.variant_id === item.variant_id ? { ...i, quantity: i.quantity + item.quantity } : i
          ),
        };
      }
      return { ...cart, items: [...cart.items, item] };
    }

    case "UPDATE_QUANTITY": {
      const { variantId, quantity } = action;
      if (quantity < 1) {
        return { ...cart, items: cart.items.filter(i => i.variant_id !== variantId) };
      }
      return {
        ...cart,
        items: cart.items.map(i => (i.variant_id === variantId ? { ...i, quantity } : i)),
      };
    }

    case "REMOVE_ITEM":
      return { ...cart, items: cart.items.filter(i => i.variant_id !== action.variantId) };

    case "REMOVE_UNAVAILABLE": {
      const unavailSet = new Set(action.unavailableVariantIds || []);
      return {
        ...cart,
        items: cart.items.filter(i => !unavailSet.has(i.variant_id)),
      };
    }

    case "SET_LOCATION_ID":
      return { ...cart, location_id: action.locationId };

    case "SET_ORDER_KIND": {
      if (action.kind === "immediate") {
        // eslint-disable-next-line no-unused-vars
        const { requested_date, requested_time, ...rest } = cart;
        return { ...rest, order_kind: "immediate" };
      }
      return { ...cart, order_kind: "scheduled" };
    }

    case "SET_SCHEDULE_SLOT":
      return { ...cart, requested_date: action.date, requested_time: action.time };

    case "CLEAR":
      return emptyCart;

    default:
      return cart;
  }
}

// ── Context ────────────────────────────────────────────────────────────────

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, loadCart);
  const [isOpen, setIsOpen] = useState(false);
  const [unavailableVariantIds, setUnavailableVariantIds] = useState([]);

  // Persist on every cart change
  useEffect(() => {
    persistCart(cart);
  }, [cart]);

  // Derive effective unavailable variant IDs based on current cart items
  const effectiveUnavailableVariantIds = useMemo(() => {
    if (!unavailableVariantIds.length) return [];
    const currentVariantIds = new Set(cart.items.map(i => i.variant_id));
    return unavailableVariantIds.filter(id => currentVariantIds.has(id));
  }, [cart.items, unavailableVariantIds]);

  // ── Mutations (all synchronous — no API calls) ─────────────────────────

  /**
   * Set the active location id for the cart
   * @param {string} locationId
   */
  const setCartLocationId = useCallback(locationId => {
    dispatch({ type: "SET_LOCATION_ID", locationId });
  }, []);

  /**
   * Sync cart items with the latest menu availability for the selected location.
   * Identifies any items in the cart that are unavailable at this location.
   * @param {Array<object>} categories - Menu categories with items
   */
  const syncMenuAvailability = useCallback(
    categories => {
      if (!Array.isArray(categories)) return;

      // Collect all menu items
      const menuItemsMap = new Map();
      categories.forEach(cat => {
        (cat.items || []).forEach(item => {
          if (item.variant_id) {
            menuItemsMap.set(item.variant_id, item);
          }
          if (item.id) {
            menuItemsMap.set(item.id, item);
          }
        });
      });

      // Check cart items against menu
      const unavailable = [];
      cart.items.forEach(cartItem => {
        const menuItem =
          menuItemsMap.get(cartItem.variant_id) || menuItemsMap.get(cartItem.product_id);
        if (!menuItem || menuItem.available === false) {
          unavailable.push(cartItem.variant_id);
        }
      });

      setUnavailableVariantIds(unavailable);
    },
    [cart.items]
  );

  /**
   * Add a menu item to the cart.
   * @param {{ product_id: string, variant_id: string, title: string, unit_price: number }} item
   */
  const addToCart = useCallback(item => {
    dispatch({
      type: "ADD_ITEM",
      item: {
        product_id: item.product_id,
        variant_id: item.variant_id,
        title: item.title,
        unit_price: item.unit_price,
        quantity: 1,
      },
    });
  }, []);

  /**
   * Update quantity for a cart item by variantId. quantity < 1 → removes item.
   * Disallows increasing quantity if item is unavailable.
   * @param {string} variantId
   * @param {number} quantity
   */
  const updateQuantity = useCallback(
    (variantId, quantity) => {
      const currentItem = cart.items.find(i => i.variant_id === variantId);
      if (
        currentItem &&
        quantity > currentItem.quantity &&
        effectiveUnavailableVariantIds.includes(variantId)
      ) {
        // Prevent increasing quantity for unavailable items
        return;
      }
      dispatch({ type: "UPDATE_QUANTITY", variantId, quantity });
    },
    [cart.items, effectiveUnavailableVariantIds]
  );

  /**
   * Remove an item from the cart by variantId.
   * @param {string} variantId
   */
  const removeFromCart = useCallback(variantId => {
    dispatch({ type: "REMOVE_ITEM", variantId });
    setUnavailableVariantIds(prev => prev.filter(id => id !== variantId));
  }, []);

  /**
   * Remove all unavailable items from the cart at once.
   */
  const removeUnavailableItems = useCallback(() => {
    dispatch({ type: "REMOVE_UNAVAILABLE", unavailableVariantIds: effectiveUnavailableVariantIds });
    setUnavailableVariantIds([]);
  }, [effectiveUnavailableVariantIds]);

  /**
   * Switch between "immediate" and "scheduled".
   * Switching to "immediate" clears requested_date/time.
   * @param {"immediate"|"scheduled"} kind
   */
  const setOrderKind = useCallback(kind => {
    dispatch({ type: "SET_ORDER_KIND", kind });
  }, []);

  /**
   * Save a date+time slot for a scheduled order.
   * @param {string} date  YYYY-MM-DD
   * @param {string} time  HH:MM
   */
  const setScheduleSlot = useCallback((date, time) => {
    dispatch({ type: "SET_SCHEDULE_SLOT", date, time });
  }, []);

  /**
   * Clear the cart completely (call after successful checkout).
   */
  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR" });
    setUnavailableVariantIds([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  // ── Derived values ───────────────────────────────────────────────────────

  const itemCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  const subtotal = cart.items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);

  const hasUnavailableItems = effectiveUnavailableVariantIds.length > 0;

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
        unavailableVariantIds: effectiveUnavailableVariantIds,
        hasUnavailableItems,
        syncMenuAvailability,
        setCartLocationId,
        setOrderKind,
        setScheduleSlot,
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
