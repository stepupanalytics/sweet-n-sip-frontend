# Feature 6: Checkout Step 1 — Frontend Integration Guide

This document provides complete API specifications, payload schemas, response structures, business validation rules, and scoped update guidelines for frontend agents working on the Vite customer application (`http://localhost:5173`).

---

## 1. Overview & Connection Details

- **Brand:** Mima
- **Backend Base URL:** `http://localhost:9000` (development) / configured backend origin
- **Frontend Origin:** `http://localhost:5173` (development) / configured frontend origin
- **Endpoint:** `POST /store/checkout/step-1`
- **Required Headers:**
  - `Content-Type: application/json`
  - `x-publishable-api-key: <MEDUSA_PUBLISHABLE_API_KEY>`
- **Credentials:** `credentials: "include"` (or Axios `withCredentials: true`) to ensure guest tracking cookies are stored by the browser.

---

## 2. API Endpoint: `POST /store/checkout/step-1`

Submits guest contact details, selected location, fulfillment method (`pickup` vs `delivery`), date & time slot, and cart items to create the native Medusa order in operational status `created`.

### Request Headers Example

```http
POST /store/checkout/step-1 HTTP/1.1
Host: localhost:9000
Content-Type: application/json
x-publishable-api-key: pk_...
```

---

### Request Payload TypeScript Interface

```typescript
export interface CheckoutStep1Payload {
  /** Customer's full name */
  name: string;

  /** Customer's email address (for notifications and order lookup) */
  email: string;

  /** Customer's phone number */
  phone: string;

  /** Selected restaurant stock location ID (e.g. from GET /store/locations) */
  location_id: string;

  /** Fulfillment method: "pickup" or "delivery" */
  fulfillment_type: "pickup" | "delivery";

  /**
   * Street and house number in one string (e.g. "Keizersgracht 123").
   * REQUIRED when fulfillment_type is "delivery".
   * OMIT or leave empty when fulfillment_type is "pickup".
   */
  address?: string;

  /**
   * Postal code (e.g. "1015 CJ").
   * REQUIRED when fulfillment_type is "delivery".
   * OMIT or leave empty when fulfillment_type is "pickup".
   */
  postal_code?: string;

  /** Optional notes or delivery/kitchen instructions */
  order_notes?: string;

  /**
   * Order payment policy kind: "today" | "scheduled".
   * Derived automatically from requested_date vs Europe/Amsterdam calendar date.
   * - Same day in Amsterdam -> "today"
   * - Future date in Amsterdam -> "scheduled"
   */
  order_kind: "today" | "scheduled";

  /** Selected date in YYYY-MM-DD format (ALWAYS required) */
  requested_date: string;

  /** Selected time in HH:mm format on 15-min grid: 11:30–21:30 (ALWAYS required) */
  requested_time: string;

  /** Array of cart items */
  items: Array<{
    /** Product ID from the menu API */
    product_id: string;
    /** Variant ID of the product */
    variant_id: string;
    /** Positive whole integer (>= 1) */
    quantity: number;
  }>;
}
```

---

## 3. Core Business & Validation Rules

### A. Location First

- The user chooses a restaurant location (**West**, **De Pijp**, or **Zuidas**) before browsing the menu.
- The `location_id` passed in checkout must match the stock location currently selected by the user.
- Items in `items[]` are validated on the backend against that location's availability (Feature 4/5 86-flag).

### B. Fulfillment Type (`pickup` vs `delivery`)

- **`fulfillment_type: "pickup"`**:
  - `address` and `postal_code` are **not required**.
  - The backend uses the selected stock location's physical address as the order's fulfillment origin.
- **`fulfillment_type: "delivery"`**:
  - `address` (house + street) and `postal_code` are **mandatory**.
  - No city field is needed (fixed to Amsterdam).
- **Partner links** (e.g. Uber Eats / Thuisbezorgd) remain frontend-only external links and never call this API.

### C. Date, Time Slot & `order_kind` Determination

- **No toggle for "immediate" vs "scheduled"**: The guest always selects a date and time slot.
- **`order_kind` logic**:
  - If `requested_date` matches today's calendar date in **Europe/Amsterdam** &rarr; `order_kind = "today"`
  - If `requested_date` is a future calendar date &rarr; `order_kind = "scheduled"`
- **Operating Hours & 15-Minute Grid**:
  - Daily window: **11:30 to 21:30** Europe/Amsterdam.
  - 15-minute grid intervals: `11:30, 11:45, 12:00, 12:15, ... 21:15, 21:30`.
  - The selected time slot must be strictly in the future.
  - After **21:30** Europe/Amsterdam time, same-day slots are not available; only future dates (`scheduled`) may be selected.

---

## 4. Request Payload Examples

### Example 1: Today Delivery Order (`order_kind: "today"`, `fulfillment_type: "delivery"`)

```json
{
  "name": "Tariq Ali",
  "email": "tariq@example.com",
  "phone": "+31612345678",
  "location_id": "sloc_01J...",
  "fulfillment_type": "delivery",
  "address": "Keizersgracht 123",
  "postal_code": "1015 CJ",
  "order_notes": "Ring bell twice, leave at front door",
  "order_kind": "today",
  "requested_date": "2026-09-06",
  "requested_time": "19:30",
  "items": [
    {
      "product_id": "prod_01J...",
      "variant_id": "variant_01J...",
      "quantity": 2
    }
  ]
}
```

### Example 2: Today Pickup Order (`order_kind: "today"`, `fulfillment_type: "pickup"`)

```json
{
  "name": "Sara Ben",
  "email": "sara@example.com",
  "phone": "+31687654321",
  "location_id": "sloc_01J...",
  "fulfillment_type": "pickup",
  "order_notes": "Extra napkins please",
  "order_kind": "today",
  "requested_date": "2026-09-06",
  "requested_time": "18:45",
  "items": [
    {
      "product_id": "prod_02J...",
      "variant_id": "variant_02J...",
      "quantity": 1
    }
  ]
}
```

### Example 3: Scheduled Delivery Order (`order_kind: "scheduled"`, `fulfillment_type: "delivery"`)

```json
{
  "name": "Fatima Hassan",
  "email": "fatima@example.com",
  "phone": "+31699887766",
  "location_id": "sloc_01J...",
  "fulfillment_type": "delivery",
  "address": "Ceintuurbaan 100",
  "postal_code": "1072 RD",
  "order_notes": "Office reception on 2nd floor",
  "order_kind": "scheduled",
  "requested_date": "2026-09-10",
  "requested_time": "12:30",
  "items": [
    {
      "product_id": "prod_01J...",
      "variant_id": "variant_01J...",
      "quantity": 3
    }
  ]
}
```

---

## 5. Response Structures & Routing

### A. Today Order Response (`200 OK`) &rarr; Proceed to Payment

When `order_kind === "today"`, the response contains `next_step: "payment"`. The frontend should clear the cart and immediately route the guest to the payment step.

```json
{
  "order": {
    "id": "order_01JMABCXYZ...",
    "display_id": 1001,
    "status": "pending",
    "operational_status": "created",
    "order_kind": "today",
    "fulfillment_type": "delivery",
    "location_id": "sloc_01J...",
    "requested_date": "2026-09-06",
    "requested_time": "19:30",
    "email": "tariq@example.com",
    "customer_name": "Tariq Ali",
    "customer_phone": "+31612345678",
    "order_notes": "Ring bell twice, leave at front door",
    "shipping_address": {
      "first_name": "Tariq Ali",
      "phone": "+31612345678",
      "address_1": "Keizersgracht 123",
      "postal_code": "1015 CJ",
      "city": "Amsterdam",
      "country_code": "nl"
    },
    "items": [
      {
        "id": "ordli_01...",
        "title": "Lamb Kabsa",
        "variant_id": "variant_01J...",
        "quantity": 2,
        "unit_price": 19.95,
        "total": 39.9
      }
    ],
    "total": 39.9,
    "currency_code": "eur"
  },
  "order_id": "order_01JMABCXYZ...",
  "order_kind": "today",
  "fulfillment_type": "delivery",
  "location_id": "sloc_01J...",
  "operational_status": "created",
  "requested_date": "2026-09-06",
  "requested_time": "19:30",
  "next_step": "payment",
  "message": "Order created. Proceed to payment."
}
```

**Frontend Action:**

1. Clear local cart from `localStorage`.
2. Navigate user to `/checkout/pay?order_id=${response.order_id}` (Feature 7).

---

### B. Scheduled Order Response (`200 OK`) &rarr; Await Restaurant Acceptance

When `order_kind === "scheduled"`, the response contains `next_step: "await_acceptance"`. **Do NOT redirect to payment.**

```json
{
  "order": {
    "id": "order_01JMSCHEDXYZ...",
    "display_id": 1002,
    "status": "pending",
    "operational_status": "created",
    "order_kind": "scheduled",
    "fulfillment_type": "delivery",
    "location_id": "sloc_01J...",
    "requested_date": "2026-09-10",
    "requested_time": "12:30",
    "email": "fatima@example.com",
    "customer_name": "Fatima Hassan",
    "customer_phone": "+31699887766",
    "order_notes": "Office reception on 2nd floor",
    "shipping_address": {
      "first_name": "Fatima Hassan",
      "phone": "+31699887766",
      "address_1": "Ceintuurbaan 100",
      "postal_code": "1072 RD",
      "city": "Amsterdam",
      "country_code": "nl"
    },
    "items": [
      {
        "id": "ordli_02...",
        "title": "Chicken Mandi",
        "variant_id": "variant_01J...",
        "quantity": 3,
        "unit_price": 17.5,
        "total": 52.5
      }
    ],
    "total": 52.5,
    "currency_code": "eur"
  },
  "order_id": "order_01JMSCHEDXYZ...",
  "order_kind": "scheduled",
  "fulfillment_type": "delivery",
  "location_id": "sloc_01J...",
  "operational_status": "created",
  "requested_date": "2026-09-10",
  "requested_time": "12:30",
  "next_step": "await_acceptance",
  "message": "Your scheduled order request has been received. You will receive an email once the restaurant accepts or rejects your order."
}
```

**Frontend Action:**

1. Clear local cart from `localStorage`.
2. Display the scheduled order confirmation screen (or navigate to `/checkout/scheduled-confirmation?order_id=${response.order_id}`).

---

### C. Error Handling (4xx)

- **`400 Bad Request`**: Validation failure (e.g. missing `location_id`, empty cart, invalid email/phone, or delivery missing address/postal code).
- **`400 Bad Request` / Slot Mismatch**: Slot is in the past, time is not on the 15-minute grid, outside 11:30–21:30 window, or mismatch between `requested_date` and `order_kind`.
- **`403 / 400 Bad Request`**: One or more cart items are unavailable at the selected location. The error message will list unavailable items.

---

## 6. Cookies Set on Response

The backend sets 30-day cookies on successful order creation:

- `mima_customer_order_id`: The created `order_id`
- `mima_customer_email`: Guest's email address
- `mima_customer_phone`: Guest's phone number
  _(Aliases `belqees*customer*_` are also set for backwards compatibility).\*

Ensure requests specify `credentials: "include"` (or Axios `withCredentials: true`) so the browser stores these cookies for Feature 8 order tracking.

---

## 7. Scoped Implementation Guide for Existing Frontend Files

When updating the existing Vite application, modify the existing components and services in place rather than creating new redundant files:

1. **Checkout Service / API Function (e.g. `src/services/checkout.ts` or `src/api/checkout.ts`):**
   - Update `submitCheckoutStep1(payload)` to send `location_id`, `fulfillment_type`, `requested_date`, `requested_time`, `order_kind`, and conditional `address`/`postal_code`.
   - Ensure `credentials: "include"` is set on the request.

2. **Checkout Form Component (e.g. `src/pages/CheckoutPage.tsx` or `src/components/CheckoutForm.tsx`):**
   - **Location Binding**: Retrieve the currently selected `location_id` from app state / cart context.
   - **Fulfillment Selector**: Provide a toggle/selector for `pickup` vs `delivery`.
     - When `pickup` is selected, hide or disable `address` and `postal_code` inputs.
     - When `delivery` is selected, show `address` and `postal_code` as required fields.
   - **Slot Selector**:
     - Date picker: Defaults to today (if before 21:30 Amsterdam time), allows future dates.
     - Time picker: Generates slots on 15-minute intervals between `11:30` and `21:30`.
     - For today: filter out time slots in the past.
   - **Determine `order_kind`**: Compare selected date with current Europe/Amsterdam date to set `"today"` vs `"scheduled"`.
   - **Response Handler**:
     - If `data.next_step === "payment"` &rarr; navigate to `/checkout/pay?order_id=${data.order_id}`.
     - If `data.next_step === "await_acceptance"` &rarr; display confirmation / navigate to scheduled status view.
     - Clear local cart upon successful step 1 submission.
