# Feature 6: Checkout Step 1 — Frontend Integration Guide

This document provides complete context, API specifications, payload schemas, response structures, and integration guidelines for frontend agents working on the Vite customer application (`belqees.nl`).

---

## 1. Overview & Authentication

- **Backend Base URL:** `http://localhost:9000` (development) / `https://api.belqees.nl` (production)
- **Endpoint:** `POST /store/checkout/step-1`
- **Required Headers:**
  - `Content-Type: application/json`
  - `x-publishable-api-key: <MEDUSA_PUBLISHABLE_API_KEY>` (required on all store routes)
  - `credentials: "include"` (or `withCredentials: true` so cookies are stored and sent with requests)

---

## 2. API Endpoint: `POST /store/checkout/step-1`

Submits guest contact details, delivery address, order scheduling type, and cart items to create the native Medusa order with initial operational status `created`.

### Request Headers Example

```http
POST /store/checkout/step-1 HTTP/1.1
Host: api.belqees.nl
Content-Type: application/json
x-publishable-api-key: pk_01...
```

---

### Request Payload Schema

```typescript
interface CheckoutStep1Payload {
  /** Customer's full name (stored as first_name in backend) */
  name: string;

  /** Customer's email address (used for order notifications & customer lookup) */
  email: string;

  /** Customer's phone number for delivery contact & SMS/order tracking */
  phone: string;

  /** Single address string containing street and house number (stored as address_1) */
  address: string;

  /** Postal code / ZIP code (e.g. "1015 CJ") */
  postal_code: string;

  /** Optional delivery instructions or notes for the kitchen / courier */
  order_notes?: string;

  /** Order kind: either "immediate" or "scheduled" */
  order_kind: "immediate" | "scheduled";

  /** Scheduled delivery date in YYYY-MM-DD format (Required if order_kind is "scheduled") */
  requested_date?: string;

  /** Scheduled delivery time in HH:mm format (Required if order_kind is "scheduled") */
  requested_time?: string;

  /** Array of cart items stored in frontend localStorage / state */
  items: Array<{
    /** Product ID from the store menu API */
    product_id: string;
    /** Variant ID of the product */
    variant_id: string;
    /** Whole positive integer quantity (minimum 1) */
    quantity: number;
  }>;
}
```

---

### Request Examples

#### A. Immediate Order (`order_kind: "immediate"`)

```json
{
  "name": "Tariq Ali",
  "email": "tariq@example.com",
  "phone": "+31612345678",
  "address": "Keizersgracht 123",
  "postal_code": "1015 CJ",
  "order_notes": "Ring bell twice, leave at front door",
  "order_kind": "immediate",
  "items": [
    {
      "product_id": "prod_01J...",
      "variant_id": "variant_01J...",
      "quantity": 2
    },
    {
      "product_id": "prod_02J...",
      "variant_id": "variant_02J...",
      "quantity": 1
    }
  ]
}
```

#### B. Scheduled Order (`order_kind: "scheduled"`)

```json
{
  "name": "Fatima Hassan",
  "email": "fatima@example.com",
  "phone": "+31687654321",
  "address": "Prinsengracht 456",
  "postal_code": "1016 HL",
  "order_notes": "Allergic to nuts",
  "order_kind": "scheduled",
  "requested_date": "2026-09-05",
  "requested_time": "19:30",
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

## 3. Response Structures

### A. Success Response for Immediate Order (`200 OK`)

When `order_kind === "immediate"`, the backend returns `next_step: "payment"`. The frontend should direct the customer to checkout step 2 (Mollie payment).

```json
{
  "order": {
    "id": "order_01JMABCXYZ...",
    "display_id": 1001,
    "status": "pending",
    "operational_status": "created",
    "order_kind": "immediate",
    "requested_date": null,
    "requested_time": null,
    "email": "tariq@example.com",
    "customer_name": "Tariq Ali",
    "customer_phone": "+31612345678",
    "order_notes": "Ring bell twice, leave at front door",
    "shipping_address": {
      "first_name": "Tariq Ali",
      "phone": "+31612345678",
      "address_1": "Keizersgracht 123",
      "postal_code": "1015 CJ",
      "city": "Netherlands",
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
  "order_kind": "immediate",
  "operational_status": "created",
  "requested_date": null,
  "requested_time": null,
  "next_step": "payment",
  "message": "Order created. Proceed to payment."
}
```

---

### B. Success Response for Scheduled Order (`200 OK`)

When `order_kind === "scheduled"`, the backend returns `next_step: "await_acceptance"`. **Do NOT proceed to payment.** Show confirmation to the user that their order request has been received and they will receive an email once accepted.

```json
{
  "order": {
    "id": "order_01JMSCHEDXYZ...",
    "display_id": 1002,
    "status": "pending",
    "operational_status": "created",
    "order_kind": "scheduled",
    "requested_date": "2026-09-05",
    "requested_time": "19:30",
    "email": "fatima@example.com",
    "customer_name": "Fatima Hassan",
    "customer_phone": "+31687654321",
    "order_notes": "Allergic to nuts",
    "shipping_address": {
      "first_name": "Fatima Hassan",
      "phone": "+31687654321",
      "address_1": "Prinsengracht 456",
      "postal_code": "1016 HL",
      "city": "Netherlands",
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
  "operational_status": "created",
  "requested_date": "2026-09-05",
  "requested_time": "19:30",
  "next_step": "await_acceptance",
  "message": "Your scheduled order request has been received. You will receive an email once the restaurant accepts or rejects your order."
}
```

---

### C. Error Responses

#### 1. Validation Error (`400 Bad Request`)

Returned when required fields are missing or improperly formatted (e.g. invalid email, missing address, empty cart):

```json
{
  "message": "Invalid request body",
  "type": "invalid_data",
  "errors": [
    {
      "message": "A valid email address is required",
      "path": ["email"]
    },
    {
      "message": "Postal code is required",
      "path": ["postal_code"]
    }
  ]
}
```

#### 2. Past or Malformed Slot (`400 Bad Request`)

Returned if scheduled order slot is in the past in Europe/Amsterdam timezone:

```json
{
  "message": "Scheduled delivery slot must be in the future",
  "type": "invalid_data"
}
```

#### 3. Unavailable Item in Cart (`400 / 403 Error`)

Returned if any item in the cart has been marked unavailable (`available: false`) by restaurant staff:

```json
{
  "message": "The following items are currently unavailable: prod_01J... Please remove them before checking out.",
  "type": "not_allowed"
}
```

---

## 4. Cookies Set on Response

The backend automatically sets 3 namespaced HTTP cookies (valid for 30 days) on successful response:

1. `belqees_customer_order_id`: The created `order_id` (e.g., `"order_01J..."`)
2. `belqees_customer_email`: Guest's email address
3. `belqees_customer_phone`: Guest's phone number

_Ensure that client-side requests use `credentials: "include"` (or Axios `withCredentials: true`) so cookies are received and persisted by the browser for Feature 8 order tracking._

---

## 5. Frontend Action Checklist

1. **Form Fields:**
   - [ ] Full Name input -> maps to `name`
   - [ ] Email input -> maps to `email`
   - [ ] Phone input -> maps to `phone`
   - [ ] Street & House Number single input -> maps to `address`
   - [ ] Postal code input -> maps to `postal_code`
   - [ ] Delivery instructions optional textarea -> maps to `order_notes`
   - [ ] "Schedule this order" toggle:
     - Off: `order_kind = "immediate"`
     - On: `order_kind = "scheduled"`, show Date picker (`requested_date`) and Time picker (`requested_time`)

2. **Flow on Response:**
   - [ ] If `response.next_step === "payment"`:
     - Clear local cart state from `localStorage`
     - Navigate user to payment step (`/checkout/pay?order_id=${response.order_id}`)
   - [ ] If `response.next_step === "await_acceptance"`:
     - Clear local cart state from `localStorage`
     - Navigate user to scheduled order confirmation page showing the message: _"Your scheduled order request has been received. You will receive an email once the restaurant accepts or rejects your order."_

3. **Frontend Request Helper Example:**

```typescript
async function submitCheckoutStep1(payload: CheckoutStep1Payload) {
  const response = await fetch(`${BACKEND_URL}/store/checkout/step-1`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-publishable-api-key": PUBLISHABLE_API_KEY,
    },
    credentials: "include", // Required to receive belqees_customer_* cookies
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Failed to submit checkout details");
  }

  return data;
}
```
