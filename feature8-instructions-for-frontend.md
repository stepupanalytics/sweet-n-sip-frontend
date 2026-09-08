# Feature 8: Guest Order Tracking & Lookup — Frontend Integration Guide

This document describes how the Vite frontend interacts with the backend for **Guest Order Tracking, Lookup, and Active Orders Listing** without requiring customer accounts, login, or passwords.

---

## 1. Overview

Guests can interact with their orders in three ways:

1. **List Active Orders**: Retrieve all non-completed/in-progress orders for the customer (ordered from latest to oldest) so the user can select and view any active order.
2. **Automatic Session Tracking**: When returning to the site, the backend reads the 30-day session cookies set during checkout step 1 (`mima_customer_order_id`, `mima_customer_email`, `mima_customer_phone`) and immediately loads their current/latest order.
3. **Manual Lookup**: If cookies are absent or expired, guests can enter their **Email**, **Phone number**, or **Order ID** into a lookup form.
4. **Direct Detail View**: Load full operational tracking data for any specific order by ID (`GET /store/orders/:id`).

---

## 2. API Endpoints

All store endpoints require the `x-publishable-api-key` header and `credentials: "include"` (so session cookies are transmitted).

---

### A. List Guest Orders — Active / In-Progress (`GET /store/orders` & `POST /store/orders`)

Returns all orders placed by the user, sorted from **latest to oldest** (`created_at` DESC).

By default, filters for **active/in-progress** orders (excludes terminal states: `delivered`, `picked-up`, `cancelled`, and `rejected`). Pass `status=all` to include full history.

#### Option 1: `GET /store/orders` (Uses cookies or query params)

- **Method**: `GET`
- **Path**: `/store/orders`
- **Optional Query Parameters**:
  - `email`: e.g. `tariq@example.com` (falls back to `mima_customer_email` cookie)
  - `phone`: e.g. `+31612345678` (falls back to `mima_customer_phone` cookie)
  - `status`: `"active"` (default) or `"all"`
- **Fetch Example**:

```typescript
// Fetches all active orders using existing session cookies
const res = await fetch("http://localhost:9000/store/orders?status=active", {
  method: "GET",
  headers: {
    "x-publishable-api-key": import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY,
  },
  credentials: "include",
});
const { orders, count } = await res.json();
```

#### Option 2: `POST /store/orders` (Body lookup for search forms)

- **Method**: `POST`
- **Path**: `/store/orders`
- **Request Body**:

```json
{
  "email": "tariq@example.com",
  "phone": "+31612345678",
  "status": "active"
}
```

- **Response Format**:

```json
{
  "orders": [
    {
      "order_id": "order_01JC9...",
      "display_id": 1025,
      "status": "pending",
      "payment_status": "captured",
      "operational_status": "preparing",
      "order_kind": "today",
      "fulfillment_type": "delivery",
      "location_id": "sloc_west",
      "location": {
        "id": "sloc_west",
        "name": "Mima Amsterdam West",
        "address": "Jan Pieter Heijestraat 180",
        "postal_code": "1054 MN",
        "city": "Amsterdam",
        "phone": "+31 20 123 4567"
      },
      "requested_date": "2026-06-15",
      "requested_time": "18:45",
      "customer_name": "Tariq Ali",
      "customer_email": "tariq@example.com",
      "customer_phone": "+31612345678",
      "items": [ ... ],
      "total": 39.0,
      "currency_code": "eur",
      "created_at": "2026-06-15T16:25:00.000Z",
      "vite_status_meaning": {
        "key": "preparing",
        "label": "Kitchen Preparing",
        "description": "The kitchen is preparing your fresh order.",
        "can_pay": false
      }
    }
  ],
  "count": 1,
  "filter": "active"
}
```

---

### B. Automatic Single Order Tracking (`GET /store/orders/track`)

Loads the single current/latest order using cookies or optional query parameters.

- **Method**: `GET`
- **Path**: `/store/orders/track`
- **Optional Query Parameters**: `order_id`, `email`, `phone`
- **Fetch Example**:

```typescript
const response = await fetch("http://localhost:9000/store/orders/track", {
  method: "GET",
  headers: {
    "x-publishable-api-key": import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY,
  },
  credentials: "include",
});
const order = await response.json();
```

---

### C. Single Order Lookup Form (`POST /store/orders/lookup`)

Used when a customer submits a search form for their latest order.

- **Method**: `POST`
- **Path**: `/store/orders/lookup`
- **Request Body**:

```json
{
  "email": "tariq@example.com",
  "phone": "+31612345678",
  "order_id": "order_01JC..."
}
```

---

### D. Direct Order Detail Tracking (`GET /store/orders/:id`)

Direct lookup when a user clicks on an order from the active orders list or opens a specific order status link.

- **Method**: `GET`
- **Path**: `/store/orders/{order_id}`
- **Fetch Example**:

```typescript
const response = await fetch(`http://localhost:9000/store/orders/${orderId}`, {
  method: "GET",
  headers: {
    "x-publishable-api-key": import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY,
  },
  credentials: "include",
});
const orderDetail = await response.json();
```

---

## 3. Single Order Payload Structure

```json
{
  "order_id": "order_01J...",
  "display_id": 1024,
  "status": "pending",
  "payment_status": "captured",
  "operational_status": "placed",
  "order_kind": "today",
  "fulfillment_type": "pickup",
  "location_id": "sloc_west",
  "location": {
    "id": "sloc_west",
    "slug": "west",
    "name": "Mima Amsterdam West",
    "address": "Jan Pieter Heijestraat 180",
    "postal_code": "1054 MN",
    "city": "Amsterdam",
    "country_code": "nl",
    "phone": "+31 20 123 4567",
    "hours": "11:30 - 21:30"
  },
  "requested_date": "2026-06-15",
  "requested_time": "18:30",
  "customer_name": "Tariq Ali",
  "customer_email": "tariq@example.com",
  "customer_phone": "+31612345678",
  "order_notes": "Extra napkins please",
  "shipping_address": {
    "first_name": "Tariq Ali",
    "phone": "+31612345678",
    "address_1": "Jan Pieter Heijestraat 180",
    "postal_code": "1054 MN",
    "city": "Amsterdam",
    "country_code": "nl"
  },
  "items": [
    {
      "id": "item_123",
      "title": "Chicken Mandi",
      "variant_id": "var_123",
      "quantity": 2,
      "unit_price": 19.5,
      "total": 39.0
    }
  ],
  "total": 39.0,
  "currency_code": "eur",
  "created_at": "2026-06-15T16:25:00.000Z",
  "paid_at": "2026-06-15T16:26:00.000Z",
  "vite_status_meaning": {
    "key": "placed",
    "label": "Payment Confirmed - Order Placed",
    "description": "Payment confirmed. Your order has been placed and received by the kitchen.",
    "can_pay": false
  }
}
```

---

## 4. Operational Status & `vite_status_meaning`

### Active / In-Progress Operational Statuses (Included in `/store/orders` list by default):

- `created` (`order_kind=today`): Waiting for payment (`can_pay: true`, with `pay_url`)
- `created` (`order_kind=scheduled`): Awaiting restaurant acceptance (`can_pay: false`)
- `accepted` (`order_kind=scheduled`): Accepted by restaurant, ready to pay (`can_pay: true`, with `pay_url`)
- `placed`: Payment confirmed, sent to kitchen (`can_pay: false`)
- `preparing`: Kitchen preparing food (`can_pay: false`)
- `ready-for-delivery`: Delivery only: packed and awaiting dispatch (`can_pay: false`)
- `out-for-delivery`: Delivery only: out for delivery (`can_pay: false`)
- `ready-for-pickup`: Pickup only: ready at restaurant counter (`can_pay: false`)

### Terminal / Completed Operational Statuses (Excluded in default active list):

- `delivered`: Delivery complete (`can_pay: false`)
- `picked-up`: Pickup complete (`can_pay: false`)
- `cancelled`: Cancelled (`can_pay: false`)
- `rejected`: Scheduled request declined by restaurant (`can_pay: false`)

---

## 5. UI Integration Pattern (Multiple Orders Selector)

1. On the frontend Orders / Tracking screen, call `GET /store/orders?status=active`.
2. If `orders.length === 0`:
   - Show lookup form (Email or Phone number input).
3. If `orders.length === 1`:
   - Directly display the live tracking progress for `orders[0]`.
4. If `orders.length > 1`:
   - Display a list/selector of active orders (showing Order #, location name, requested slot, total, and status badge).
   - When the user selects an order, display that order's full status and details.
