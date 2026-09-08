# Feature 7 — Frontend Implementation Guide (Checkout Step 2 / Pay)

## 1. Overview & Context

This document explains how the Vite customer frontend (`http://localhost:5173`) interacts with the backend for **Feature 7 (Checkout Step 2 / Payment Confirmation)**.

In the Mima workflow:

- **`today` orders (`order_kind: "today"`):** After completing Step 1 (`POST /store/checkout/step-1`), the order is created with `operational_status: "created"`, and the response specifies `next_step: "payment"`. The customer is directed immediately to the payment page (`/checkout/pay?order_id=<order_id>`).
- **`scheduled` orders (`order_kind: "scheduled"`):** After Step 1, the order is created with `operational_status: "created"` and `next_step: "await_acceptance"`. The guest waits for restaurant staff to accept the order. Once accepted (in Admin / Feature 9), the guest visits `/checkout/pay?order_id=<order_id>` to pay.

> [!NOTE]
> **Demo / POC Mode Behavior:**
> External payment gateway redirects (Mollie) are not integrated in this demo phase. Instead, the payment page directly calls the demo payment confirmation API (`POST /store/checkout/pay`), which validates pay guards, sets `operational_status: "placed"` in the database, and returns the confirmed order.

---

## 2. API Endpoints Reference

All store requests should include the publishable API key header:

- `x-publishable-api-key: <VITE_MEDUSA_PUBLISHABLE_KEY>`
- Base URL: `http://localhost:9000` (or `import.meta.env.VITE_MEDUSA_BACKEND_URL`)

### A. Check Payment Eligibility

**`GET /store/checkout/pay?order_id=<order_id>`**  
_(Alias: `GET /store/checkout/step-2?order_id=<order_id>`)_

Use this endpoint when loading the `/checkout/pay` page to verify if the order can be paid and fetch its summary details.

#### Query Parameters:

| Param      | Type     | Required | Description                                           |
| ---------- | -------- | -------- | ----------------------------------------------------- |
| `order_id` | `string` | Yes      | The Medusa order ID from step 1 (e.g. `order_01J...`) |

#### Response (`200 OK`):

```json
{
  "order_id": "order_01JMABC123XYZ",
  "display_id": 101,
  "can_pay": true,
  "status": "payable",
  "operational_status": "created",
  "order_kind": "today",
  "fulfillment_type": "pickup",
  "location_id": "sloc_west",
  "requested_date": "2026-06-15",
  "requested_time": "18:00",
  "customer_name": "Tariq Ali",
  "customer_phone": "+31612345678",
  "customer_email": "tariq@example.com",
  "total": 25.5,
  "currency_code": "eur",
  "items": [
    {
      "id": "item_01...",
      "title": "Chicken Mandi",
      "variant_id": "var_01...",
      "quantity": 1,
      "unit_price": 25.5,
      "total": 25.5
    }
  ],
  "message": "Order is ready for payment."
}
```

#### Status Matrix in `GET` Response:

| `order_kind`           | `operational_status` | `can_pay` | `status`              | Meaning / UI State                                                                           |
| ---------------------- | -------------------- | --------- | --------------------- | -------------------------------------------------------------------------------------------- |
| `today`                | `created`            | `true`    | `payable`             | Ready to pay. Show order summary + "Pay & Place Order" button.                               |
| `scheduled`            | `accepted`           | `true`    | `payable`             | Restaurant accepted. Show order summary + "Pay & Place Order" button.                        |
| `scheduled`            | `created`            | `false`   | `awaiting_acceptance` | Restaurant has not accepted yet. Show "Waiting for restaurant approval". Disable pay button. |
| `today` or `scheduled` | `placed`             | `false`   | `already_paid`        | Order is already paid. Show "Order already placed" + link to tracking.                       |
| `scheduled`            | `rejected`           | `false`   | `rejected`            | Restaurant declined this order. Show rejection notice.                                       |
| any                    | `cancelled`          | `false`   | `cancelled`           | Order was cancelled.                                                                         |

---

### B. Confirm Demo Payment

**`POST /store/checkout/pay`**  
_(Alias: `POST /store/checkout/step-2`)_

Use this endpoint when the customer clicks the "Pay Now" / "Confirm Payment (Demo)" button.

#### Request Body (`application/json`):

```json
{
  "order_id": "order_01JMABC123XYZ"
}
```

#### Response (`200 OK`):

```json
{
  "success": true,
  "order_id": "order_01JMABC123XYZ",
  "display_id": 101,
  "operational_status": "placed",
  "order_kind": "today",
  "fulfillment_type": "pickup",
  "location_id": "sloc_west",
  "requested_date": "2026-06-15",
  "requested_time": "18:00",
  "customer_email": "tariq@example.com",
  "customer_name": "Tariq Ali",
  "customer_phone": "+31612345678",
  "total": 25.5,
  "currency_code": "eur",
  "paid_at": "2026-09-07T07:45:00.000Z",
  "message": "Payment confirmed successfully. Order is placed with the kitchen.",
  "order": {
    "id": "order_01JMABC123XYZ",
    "display_id": 101,
    "status": "pending",
    "operational_status": "placed",
    "order_kind": "today",
    "fulfillment_type": "pickup",
    "total": 25.5,
    "currency_code": "eur",
    "items": [ ... ],
    "shipping_address": { ... },
    "paid_at": "2026-09-07T07:45:00.000Z"
  }
}
```

#### Error Responses:

- `400 Bad Request` (`INVALID_DATA`):
  - "Order has already been paid and placed."
- `400 Bad Request` (`NOT_ALLOWED`):
  - "Scheduled order has not been accepted by the restaurant yet. Payment is only allowed after acceptance."
  - "Scheduled order was rejected by the restaurant and cannot be paid."
- `404 Not Found`:
  - "Order order\_... not found."

---

## 3. Frontend Implementation Flow

### Flow 1: Today Checkout Flow

```text
Checkout Step 1 Form
  ↓
Submit POST /store/checkout/step-1
  ↓ Returns { order_id: "...", next_step: "payment" }
Navigate to /checkout/pay?order_id=<order_id>
  ↓
GET /store/checkout/pay?order_id=<order_id>
  ↓ Returns { can_pay: true, status: "payable", total: 25.50, items: [...] }
Render order summary & "Confirm Demo Payment" button
  ↓
User clicks "Confirm Demo Payment"
  ↓
POST /store/checkout/pay with { order_id }
  ↓ Returns { success: true, operational_status: "placed" }
Clear Vite localStorage cart
  ↓
Display Order Confirmation screen with order #, pickup/delivery details, and operational status "placed"
```

### Flow 2: Scheduled Checkout Flow

```text
Checkout Step 1 Form (Future date picked)
  ↓
Submit POST /store/checkout/step-1
  ↓ Returns { order_id: "...", next_step: "await_acceptance" }
Display "Request Received. We will notify you by email when the restaurant accepts your order."
  ↓
(Restaurant staff accepts order in Admin)
  ↓
Guest visits /checkout/pay?order_id=<order_id>
  ↓
GET /store/checkout/pay?order_id=<order_id>
  ├── If still created: shows "Awaiting restaurant acceptance" (pay button disabled)
  ├── If accepted: can_pay = true, enables "Pay & Place Order" button
  └── If rejected: shows "Order was declined"
  ↓
User clicks "Pay & Place Order" -> POST /store/checkout/pay
  ↓
Success -> Clear localStorage cart -> Confirmation screen
```

---

## 4. Frontend Code Example (React / TypeScript)

```tsx
import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

interface PayOrderSummary {
  order_id: string;
  display_id?: number | null;
  can_pay: boolean;
  status: string;
  operational_status: string;
  order_kind: "today" | "scheduled";
  fulfillment_type: "pickup" | "delivery";
  requested_date?: string | null;
  requested_time?: string | null;
  total?: number | null;
  currency_code: string;
  items: Array<{
    id: string;
    title?: string | null;
    quantity: number;
    unit_price?: number | null;
    total?: number | null;
  }>;
  message: string;
}

export function CheckoutPayPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get("order_id");

  const [order, setOrder] = useState<PayOrderSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paidSuccess, setPaidSuccess] = useState(false);

  const backendUrl = import.meta.env.VITE_MEDUSA_BACKEND_URL || "http://localhost:9000";
  const publishableKey = import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY;

  // 1. Fetch order payment eligibility
  useEffect(() => {
    if (!orderId) {
      setError("No order ID provided in URL.");
      setLoading(false);
      return;
    }

    async function fetchEligibility() {
      try {
        const res = await fetch(
          `${backendUrl}/store/checkout/pay?order_id=${encodeURIComponent(orderId)}`,
          {
            headers: {
              "x-publishable-api-key": publishableKey || "",
            },
          }
        );

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Failed to load order");
        }

        setOrder(data);
      } catch (err: any) {
        setError(err.message || "Error loading order details");
      } finally {
        setLoading(false);
      }
    }

    fetchEligibility();
  }, [orderId, backendUrl, publishableKey]);

  // 2. Handle demo payment submission
  async function handleConfirmPayment() {
    if (!orderId) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`${backendUrl}/store/checkout/pay`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": publishableKey || "",
        },
        body: JSON.stringify({ order_id: orderId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Payment confirmation failed");
      }

      // Clear local cart from storage upon successful placement
      localStorage.removeItem("mima_cart");

      setPaidSuccess(true);
    } catch (err: any) {
      setError(err.message || "Payment failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div>Loading order details...</div>;
  if (error) return <div className="text-red-600">Error: {error}</div>;
  if (!order) return <div>Order not found.</div>;

  if (paidSuccess || order.operational_status === "placed") {
    return (
      <div className="p-6 bg-green-50 rounded-lg">
        <h2 className="text-2xl font-bold text-green-800">Order Placed & Paid!</h2>
        <p className="mt-2 text-gray-700">
          Order #{order.display_id || order.order_id} has been placed with the kitchen.
        </p>
        <p className="text-sm text-gray-600">
          {order.fulfillment_type === "pickup" ? "Pickup" : "Delivery"} requested for{" "}
          {order.requested_date} at {order.requested_time}.
        </p>
      </div>
    );
  }

  if (order.status === "awaiting_acceptance") {
    return (
      <div className="p-6 bg-yellow-50 rounded-lg">
        <h2 className="text-xl font-bold text-yellow-800">Waiting for Restaurant Acceptance</h2>
        <p className="mt-2 text-gray-700">
          Your scheduled order request for {order.requested_date} at {order.requested_time} has been
          received. You will receive an email once the restaurant confirms your order.
        </p>
      </div>
    );
  }

  if (order.status === "rejected") {
    return (
      <div className="p-6 bg-red-50 rounded-lg">
        <h2 className="text-xl font-bold text-red-800">Order Declined</h2>
        <p className="mt-2 text-gray-700">
          We apologize, but this scheduled order request was declined by the restaurant.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6 bg-white shadow rounded-lg">
      <h1 className="text-2xl font-bold mb-4">Complete Payment (Demo)</h1>

      <div className="border-b pb-4 mb-4">
        <p className="text-gray-600">
          Order:{" "}
          <span className="font-semibold text-gray-800">#{order.display_id || order.order_id}</span>
        </p>
        <p className="text-gray-600">
          Fulfillment: <span className="font-semibold capitalize">{order.fulfillment_type}</span>
        </p>
        <p className="text-gray-600">
          Time:{" "}
          <span className="font-semibold">
            {order.requested_date} @ {order.requested_time}
          </span>
        </p>
      </div>

      <div className="mb-4">
        <h3 className="font-semibold text-gray-800 mb-2">Order Items</h3>
        <ul className="divide-y">
          {order.items.map(item => (
            <li key={item.id} className="py-2 flex justify-between">
              <span>
                {item.quantity}x {item.title}
              </span>
              <span>€{(item.total || 0).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between font-bold text-lg pt-4 border-t mt-2">
          <span>Total</span>
          <span>€{(order.total || 0).toFixed(2)}</span>
        </div>
      </div>

      <button
        onClick={handleConfirmPayment}
        disabled={!order.can_pay || submitting}
        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded transition disabled:opacity-50"
      >
        {submitting
          ? "Processing Payment..."
          : `Pay €${(order.total || 0).toFixed(2)} & Place Order`}
      </button>
    </div>
  );
}
```

---

## 5. Important Rules & Reminders for Frontend

1. **Clear Cart Only on Success:**
   - Do **NOT** clear the frontend cart in Step 1.
   - Clear `localStorage` cart **only** when `POST /store/checkout/pay` returns `200 OK` (`operational_status: "placed"`).
2. **Never Trust Frontend for State:**
   - Always query `GET /store/checkout/pay?order_id=...` to check if `can_pay === true`.
   - If a scheduled order is still `created`, the API will return `can_pay: false` with `status: "awaiting_acceptance"`.
3. **Publishable API Key:**
   - Always include header `x-publishable-api-key`.
