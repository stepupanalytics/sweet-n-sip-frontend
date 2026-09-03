# Feature 5 — Guest Cart: Frontend Instructions

## Architecture

The cart lives **entirely in the frontend** until the user clicks the checkout button.

- No backend calls when adding, removing, or changing quantities.
- Prices and subtotals are calculated on the frontend using the prices already received from the menu API.
- The cart is kept in memory (or `localStorage` for persistence across page refreshes).
- The backend only sees the cart for the **first time** when the user submits checkout step 1 (Feature 6).

---

## What the Backend Does NOT Do (Feature 5)

There are **no** cart management endpoints. Do not call the backend to:

- Create a cart
- Add an item
- Update item quantity
- Remove an item
- Store the cart

All of this is handled in frontend state.

---

## Cart State Shape

Keep the cart in a local state object (or `localStorage`). Suggested shape:

```ts
type CartItem = {
  product_id: string; // Medusa product ID
  variant_id: string; // Medusa variant ID
  title: string; // e.g. "Shawarma Chicken"
  quantity: number; // integer >= 1
  unit_price: number; // from menu API, e.g. 9.95 (EUR, already decimal — not cents)
};

type Cart = {
  items: CartItem[];
  order_kind: "immediate" | "scheduled";
  requested_date?: string; // "YYYY-MM-DD", only set when order_kind === "scheduled"
  requested_time?: string; // "HH:MM" 24h, only set when order_kind === "scheduled"
};
```

Initialize cart as:

```ts
const emptyCart: Cart = {
  items: [],
  order_kind: "immediate",
};
```

---

## Price Calculation (Frontend)

Prices come from the menu API (`GET /store/menu`). Store them in the cart item when the user adds something.

```ts
// Subtotal for a single line item
const lineSubtotal = item.unit_price * item.quantity;

// Cart subtotal (show as "Subtotal" or "Estimated total")
const cartSubtotal = cart.items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

// Format for display (EUR)
const formatPrice = (amount: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(amount);
```

**Important rules:**

- Prices from the menu API are already in euros as decimals (`9.95` = €9.95). Do **not** divide by 100.
- Show the cart total as **"Subtotal"** or **"Estimated total"** — the exact final amount (with possible adjustments) will be confirmed at the payment step.
- Never trust a price the user could have manipulated. The backend recalculates everything at checkout.

---

## Cart Operations (Frontend Only — No API Calls)

### Add Item

```ts
function addItem(cart: Cart, newItem: CartItem): Cart {
  const existing = cart.items.find(i => i.variant_id === newItem.variant_id);
  if (existing) {
    // Increment quantity if already in cart
    return {
      ...cart,
      items: cart.items.map(i =>
        i.variant_id === newItem.variant_id ? { ...i, quantity: i.quantity + newItem.quantity } : i
      ),
    };
  }
  return { ...cart, items: [...cart.items, newItem] };
}
```

### Update Quantity

```ts
function updateQuantity(cart: Cart, variant_id: string, quantity: number): Cart {
  if (quantity < 1) return removeItem(cart, variant_id);
  return {
    ...cart,
    items: cart.items.map(i => (i.variant_id === variant_id ? { ...i, quantity } : i)),
  };
}
```

### Remove Item

```ts
function removeItem(cart: Cart, variant_id: string): Cart {
  return { ...cart, items: cart.items.filter(i => i.variant_id !== variant_id) };
}
```

### Set Order Kind

```ts
function setOrderKind(cart: Cart, kind: "immediate" | "scheduled"): Cart {
  if (kind === "immediate") {
    const { requested_date, requested_time, ...rest } = cart;
    return { ...rest, order_kind: "immediate" };
  }
  return { ...cart, order_kind: "scheduled" };
}
```

### Set Schedule Slot

```ts
function setScheduleSlot(cart: Cart, date: string, time: string): Cart {
  return { ...cart, requested_date: date, requested_time: time };
}
```

---

## Menu Item Availability

When rendering the menu, each product has `metadata.available` (set by Feature 4's admin toggle).

- If `metadata.available === false` → show item as **unavailable** (greyed out, no "Add" button).
- If `metadata.available !== false` (i.e. `true`, `null`, or `undefined`) → item is available.

Do not rely on any cart endpoint for this — the menu API already returns this flag.

```ts
// From GET /store/menu response
const isAvailable = (product: MenuItem) => product.metadata?.available !== false;
```

---

## Persist Cart Across Refreshes (Optional but Recommended)

Save the cart to `localStorage` so the user doesn't lose it on page refresh:

```ts
// Save
localStorage.setItem("belqees_cart", JSON.stringify(cart));

// Restore on load
const saved = localStorage.getItem("belqees_cart");
const cart: Cart = saved ? JSON.parse(saved) : emptyCart;
```

---

## Scheduled Order UI

Show a toggle: **"Schedule this order"** (off = immediate, on = scheduled).

When toggled ON:

- Show a **date picker** and **time picker** (Europe/Amsterdam timezone).
- Store the selection in the cart: `requested_date` (YYYY-MM-DD) and `requested_time` (HH:MM, 24h).
- Do a client-side future check: slot must be after "now" in Amsterdam time. Suggest showing times in 30-minute slots starting from ~30 minutes from now.
- The backend will re-validate this at checkout time.

When toggled OFF:

- Clear `requested_date` and `requested_time` from cart state.

---

## What Happens at Checkout (Handoff to Feature 6)

When the user clicks **"Proceed to Checkout"**, the frontend opens **checkout step 1** (name, email, phone, address). At submission, send the **full cart** to the backend in one call.

The backend (Feature 6) will:

1. Re-validate all items (availability, quantities).
2. Create the Medusa cart + add items internally.
3. Create the Medusa order.
4. Return an `order_id` and instructions for next steps.

### Payload sent to Feature 6

```ts
// POST /store/checkout  (Feature 6 — not yet implemented)
{
  // Guest details
  name: "Ahmed Al-Rashid",
  email: "ahmed@example.com",
  phone: "+31612345678",
  address: {
    address_1: "Rozengracht 100",
    city: "Amsterdam",
    postal_code: "1016 NB",
    country_code: "NL"
  },

  // Cart items (from frontend cart state)
  items: [
    {
      product_id: "prod_01J...",
      variant_id: "variant_01J...",
      quantity: 2
    }
  ],

  // Order kind + optional schedule
  order_kind: "immediate",         // or "scheduled"
  requested_date: null,            // or "2026-09-10" when scheduled
  requested_time: null             // or "18:30" when scheduled
}
```

**After a successful Feature 6 response:**

- Clear the `belqees_cart` localStorage entry.
- Store the returned `order_id` (and optionally email/phone) in a cookie for Feature 8 order tracking.

---

## Error Handling at Checkout

The backend will return errors in this shape:

```json
{
  "type": "not_allowed" | "invalid_data" | "not_found",
  "message": "Human-readable description"
}
```

Common errors to handle gracefully:

| Backend message                                        | What to show the user                                                                                        |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `"Cannot checkout with an empty cart"`                 | "Your cart is empty."                                                                                        |
| `"The following items are currently unavailable: ..."` | "Some items in your cart are no longer available. Please remove them and try again." + highlight those items |
| `"Invalid quantity for variant ..."`                   | "One or more quantities are invalid."                                                                        |
| `"requested_date and requested_time are required..."`  | "Please select a date and time for your scheduled order."                                                    |
| `"The requested date/time must be in the future..."`   | "Your selected time slot has passed. Please choose a future time."                                           |

---

## Summary

| Action                    | How                                                       |
| ------------------------- | --------------------------------------------------------- |
| User adds item            | Update frontend state only                                |
| User changes qty          | Update frontend state only                                |
| User removes item         | Update frontend state only                                |
| User toggles schedule     | Update frontend state only                                |
| User picks date/time      | Update frontend state only                                |
| Show cart total           | Calculate locally from `item.unit_price × quantity`       |
| User submits checkout     | `POST /store/checkout` (Feature 6) with full cart payload |
| After successful checkout | Clear cart from localStorage                              |
