# Feature 5 — Guest Cart & Validation: Frontend Update Instructions

> **Note for Frontend Agent / Developers:**
> The frontend already has an initial implementation of the guest cart. **Do not create new duplicate files.** Instead, update your existing cart state, types, helpers, and UI components to align with the revised contracts below.

---

## 1. Architecture & Key Changes

1. **Location-First Cart**:
   - The cart is **bound to the selected restaurant location** (`location_id`).
   - The guest selects a location (**West**, **De Pijp**, or **Zuidas**) before browsing.
   - If the guest changes the location, the frontend must clear or re-validate the cart items against the new location's menu.
2. **Order Kind (`today` | `scheduled`)**:
   - Locked names: `order_kind` is `"today"` or `"scheduled"`. Do **not** use `"immediate"`, `"asap"`, or `"future"`.
   - **No "schedule this order" boolean toggle.** The user always selects a **date** and **time slot** (`requested_date` and `requested_time`).
   - The frontend infers `order_kind` by comparing `requested_date` with today's calendar date in **`Europe/Amsterdam`**:
     - Same calendar day → `order_kind: "today"`
     - Any future calendar day → `order_kind: "scheduled"`
3. **15-Minute Slot Grid & Operating Hours**:
   - Operating hours: **11:30 – 21:30** `Europe/Amsterdam` every day.
   - 15-minute grid: `:00`, `:15`, `:30`, `:45` (e.g. `11:30`, `11:45`, `12:00`, ... `21:15`, `21:30`).
   - Must be strictly in the future (relative to current Amsterdam time).
   - **After 21:30 Europe/Amsterdam:** Today is no longer selectable; only future dates (`scheduled`) are allowed.
4. **Fulfillment Type (`pickup` | `delivery`)**:
   - Locked names: `fulfillment_type` is `"pickup"` or `"delivery"`.
   - `delivery`: `address` (house + street as one single string) and `postal_code` are required.
   - `pickup`: `address` and `postal_code` are omitted / not required.
5. **Brand & LocalStorage Key**:
   - LocalStorage key: `mima_cart` (with fallback to `belqees_cart` if migrating).
   - Brand name: **Mima**.

---

## 2. Updated Cart Types & State Shape

Update your existing TypeScript types and cart state:

```ts
export type FulfillmentType = "pickup" | "delivery";
export type OrderKind = "today" | "scheduled";

export type CartItem = {
  product_id: string; // Medusa product ID
  variant_id: string; // Medusa variant ID
  title: string; // e.g. "Chicken Mandi"
  quantity: number; // integer >= 1
  unit_price: number; // e.g. 19.95 (EUR decimal, NOT cents)
  thumbnail?: string | null;
};

export type CartState = {
  location_id: string; // Stock location ID (e.g., "sloc_west" or location ID from GET /store/locations)
  fulfillment_type: FulfillmentType;
  items: CartItem[];
  order_kind: OrderKind;
  requested_date: string; // "YYYY-MM-DD" in Europe/Amsterdam
  requested_time: string; // "HH:mm" on 15-min interval (11:30–21:30)
  order_notes?: string; // Optional instructions
};
```

---

## 3. Slot Helper & Order Kind Inference

Implement / update helper functions to compute Amsterdam time, valid slots, and order kind:

```ts
/**
 * Returns current date/time info in Europe/Amsterdam timezone
 */
export function getAmsterdamNow(): {
  dateStr: string; // "YYYY-MM-DD"
  timeStr: string; // "HH:mm"
  hours: number;
  minutes: number;
  isAfterClosing: boolean; // true if after 21:30 Amsterdam
} {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(new Date());
  const findPart = (t: string) => parts.find(p => p.type === t)?.value ?? "00";

  const year = findPart("year");
  const month = findPart("month");
  const day = findPart("day");
  const hours = Number(findPart("hour"));
  const minutes = Number(findPart("minute"));

  const dateStr = `${year}-${month}-${day}`;
  const timeStr = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
  const isAfterClosing = hours * 60 + minutes >= 21 * 60 + 30;

  return { dateStr, timeStr, hours, minutes, isAfterClosing };
}

/**
 * Derives order_kind from selected date
 */
export function deriveOrderKind(requestedDate: string): OrderKind {
  const { dateStr } = getAmsterdamNow();
  return requestedDate === dateStr ? "today" : "scheduled";
}

/**
 * Generates available 15-minute time slots for a given date
 */
export function getAvailableTimeSlots(selectedDate: string): string[] {
  const { dateStr, hours: nowHours, minutes: nowMinutes, isAfterClosing } = getAmsterdamNow();
  const isToday = selectedDate === dateStr;

  if (isToday && isAfterClosing) {
    return []; // Today is closed after 21:30
  }

  const slots: string[] = [];
  const startMinutes = 11 * 60 + 30; // 11:30
  const endMinutes = 21 * 60 + 30; // 21:30

  for (let mins = startMinutes; mins <= endMinutes; mins += 15) {
    if (isToday && mins <= nowHours * 60 + nowMinutes) {
      continue; // Skip past slots for today
    }
    const h = String(Math.floor(mins / 60)).padStart(2, "0");
    const m = String(mins % 60).padStart(2, "0");
    slots.push(`${h}:${m}`);
  }

  return slots;
}
```

---

## 4. Location Switch Handling

When the user switches locations in the UI:

1. Update `location_id` in the cart state.
2. If changing to a new location, clear the cart or re-fetch the menu for that `location_id` and remove any items that are 86'd / unavailable at the new location.
3. Keep `mima_cart` in sync in `localStorage`:

```ts
// Example: update location in cart
function setLocation(newLocationId: string) {
  setCart(prev => ({
    ...prev,
    location_id: newLocationId,
    // Optional: clear items if switching location, or filter unavailable items
  }));
}
```

---

## 5. Price & Total Calculations

Prices from the menu API (`GET /store/menu?location_id=...`) are decimal EUR numbers (e.g. `19.95`).

```ts
// Calculate subtotal
export const calculateCartSubtotal = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);

// Format EUR
export const formatEUR = (amount: number): string =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(amount);
```

---

## 6. Handoff to Checkout Step 1 (Feature 6 API)

When the user clicks "Proceed to Checkout" / submits Step 1, send the request to:

**Endpoint:** `POST /store/checkout/step-1`  
**Headers:**

- `Content-Type: application/json`
- `x-publishable-api-key: <NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY>`

### Request Payload

```json
{
  "name": "Ahmed Al-Rashid",
  "email": "ahmed@example.com",
  "phone": "+31612345678",
  "location_id": "sloc_01J...",
  "fulfillment_type": "delivery",
  "address": "Rozengracht 100",
  "postal_code": "1016 NB",
  "order_notes": "Ring doorbell twice",
  "order_kind": "today",
  "requested_date": "2026-09-10",
  "requested_time": "18:30",
  "items": [
    {
      "product_id": "prod_01J...",
      "variant_id": "variant_01J...",
      "quantity": 2
    }
  ]
}
```

_Note: For `fulfillment_type: "pickup"`, omit `address` and `postal_code`._

### Response Handling

```ts
type CheckoutStep1Response = {
  order: any;
  order_id: string;
  order_kind: "today" | "scheduled";
  fulfillment_type: "pickup" | "delivery";
  location_id: string;
  operational_status: "created";
  requested_date: string;
  requested_time: string;
  next_step: "payment" | "await_acceptance";
  message: string;
};
```

1. **If `next_step === "payment"` (`today` order)**:
   - Clear the frontend cart from state / `localStorage`.
   - Route to payment screen (Feature 7: `/checkout/pay?order_id=<order_id>`).
2. **If `next_step === "await_acceptance"` (`scheduled` order)**:
   - Clear the frontend cart from state / `localStorage`.
   - Route to confirmation screen informing the user that their scheduled order has been received and they will receive an email once accepted.

---

## 7. Error Handling Checklist

Handle HTTP 400/404/422 responses from the backend:

| Backend Error Case           | Message / UI Reaction                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------ |
| Cart is empty                | "Your cart is empty. Please add items before checking out."                                      |
| Item unavailable at location | "The following items are currently unavailable: [Item Name]. Please remove them from your cart." |
| Invalid slot grid / time     | "Please select a 15-minute time slot between 11:30 and 21:30."                                   |
| Today closed after 21:30     | "Today is no longer available after 21:30 Europe/Amsterdam; please choose a future date."        |
| Order kind vs date mismatch  | Re-calculate `order_kind` using `deriveOrderKind(requested_date)` before submitting.             |
| Missing address for delivery | "Please enter your delivery address and postal code."                                            |
