# Frontend Integration Instructions — Feature 9: Operational Workflow & Restaurant States

This document explains how the **Vite Customer Frontend** interacts with the backend's **Feature 9 Operational Workflow** and how to update the customer tracking and payment UI.

---

## 1. Overview & Architecture

Medusa handles commerce state (Order rows, items, payments). **Feature 9** adds the restaurant operational state machine (`operational_status`), controlled by restaurant staff in the Admin dashboard:

```text
Today:
  created (Step 1) ──> placed (Paid) ──> preparing ──┬──> [Delivery] ready-for-delivery ──> out-for-delivery ──> delivered (Done)
                                                     └──> [Pickup]   ready-for-pickup   ──> picked-up (Done)

Scheduled:
  created (Step 1) ──> accepted (Staff yes) ──> placed (Paid via Pay URL) ──> [Kitchen flow above]
                   └──> rejected (Staff no) [Terminal]
```

---

## 2. Operational Status Matrix & Customer Meanings

The store tracking API (`GET /store/orders/:id` and `GET /store/orders/track`) returns `operational_status` and `vite_status_meaning`:

| `operational_status` | `order_kind` | Meaning for Customer                            | Customer Action / UI                                           |
| -------------------- | ------------ | ----------------------------------------------- | -------------------------------------------------------------- |
| `created`            | `today`      | Waiting for payment completion                  | Redirect to `/checkout/pay?order_id=...`                       |
| `created`            | `scheduled`  | Request received, waiting for restaurant review | Show "Waiting for restaurant confirmation" notice              |
| `accepted`           | `scheduled`  | Restaurant accepted your booking                | Show **"Pay Now"** button linking to pay URL                   |
| `placed`             | Both         | Paid & confirmed. Sent to kitchen queue         | Show "Order confirmed. Kitchen queue."                         |
| `preparing`          | Both         | Kitchen is actively cooking                     | Show "Kitchen is preparing your order" (active step)           |
| `ready-for-delivery` | `delivery`   | Food is packed and ready for courier            | Show "Food is packed and ready for delivery"                   |
| `out-for-delivery`   | `delivery`   | Courier is on the way                           | Show "Courier is on the way to your address"                   |
| `delivered`          | `delivery`   | Order delivered                                 | Show "Delivered — Enjoy your meal!" (Terminal)                 |
| `ready-for-pickup`   | `pickup`     | Food is ready on the counter                    | Show "Your order is ready for pickup at the counter!"          |
| `picked-up`          | `pickup`     | Customer picked up food                         | Show "Picked up — Enjoy your meal!" (Terminal)                 |
| `rejected`           | `scheduled`  | Restaurant declined request                     | Show "Restaurant was unable to accept this booking" (Terminal) |
| `cancelled`          | Both         | Order cancelled                                 | Show "Order cancelled" (Terminal)                              |

---

## 3. Key Frontend Updates in Vite

### A. Order Tracking Screen (`/orders/:id` or `/track`)

#### 1. Live Polling

Since restaurant staff move order statuses in real-time from the Admin dashboard:

- Implement client polling on the tracking screen (e.g. refetch `GET /store/orders/:id` every **10–15 seconds** while the order is not in a terminal state).
- Terminal states to stop polling: `delivered`, `picked-up`, `rejected`, `cancelled`.

#### 2. Visual Progress Stepper

##### Delivery Stepper:

1. **Confirmed** (`placed`)
2. **Preparing** (`preparing` / `ready-for-delivery`)
3. **On the Way** (`out-for-delivery`)
4. **Delivered** (`delivered`)

##### Pickup Stepper:

1. **Confirmed** (`placed`)
2. **Preparing** (`preparing`)
3. **Ready for Pickup** (`ready-for-pickup`)
4. **Collected** (`picked-up`)

#### 3. Scheduled Awaiting Approval Banner

When `order_kind === "scheduled"` and `operational_status === "created"`:

- Display a pending banner: _"Your scheduled booking for [Date] at [Time] has been submitted. Our restaurant will review and confirm shortly."_

#### 4. Scheduled Accepted "Pay Now" CTA

When `order_kind === "scheduled"` and `operational_status === "accepted"`:

- Display a prominent call-to-action:
  ```tsx
  {
    order.operational_status === "accepted" && order.vite_status_meaning?.can_pay && (
      <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl">
        <h3 className="text-emerald-800 font-bold">Your booking has been accepted!</h3>
        <p className="text-emerald-700 text-sm mt-1">
          Please complete payment to confirm your order.
        </p>
        <a
          href={`/checkout/pay?order_id=${order.order_id}`}
          className="mt-3 inline-block bg-emerald-600 text-white font-semibold px-5 py-2.5 rounded-lg"
        >
          Complete Payment (€{order.total?.toFixed(2)})
        </a>
      </div>
    );
  }
  ```

---

### B. Payment Page (`/checkout/pay?order_id=...`)

When the customer opens the pay link from an email or tracking page:

1. **Fetch Order Details (`GET /store/checkout/pay?order_id=<id>`):**
   - If `order_kind === "scheduled"` and `operational_status === "created"`, backend returns 400 with message: _"Scheduled order has not been accepted by the restaurant yet."_ Vite should display a friendly message: _"Please wait for restaurant confirmation before paying."_
   - If `operational_status === "accepted"` (scheduled) or `operational_status === "created"` (today), backend allows payment and returns order summary.
   - If already `placed`, display _"This order is already paid."_ with a button to view tracking.

2. **Confirm Payment (`POST /store/checkout/pay`):**
   ```ts
   const response = await fetch(`${BACKEND_URL}/store/checkout/pay`, {
     method: "POST",
     headers: {
       "Content-Type": "application/json",
       "x-publishable-api-key": PUBLISHABLE_KEY,
     },
     body: JSON.stringify({
       order_id: orderId,
     }),
   });
   const data = await response.json();
   // Redirect to tracking screen:
   navigate(`/track?order_id=${orderId}`);
   ```

---

## 4. TypeScript Types for Frontend

Add these types to your Vite frontend types file (e.g. `src/types/order.ts`):

```typescript
export type OperationalStatus =
  | "created"
  | "accepted"
  | "placed"
  | "preparing"
  | "ready-for-delivery"
  | "out-for-delivery"
  | "delivered"
  | "ready-for-pickup"
  | "picked-up"
  | "cancelled"
  | "rejected";

export type OrderKind = "today" | "scheduled";
export type FulfillmentType = "pickup" | "delivery";

export interface ViteStatusMeaning {
  key: string;
  label: string;
  description: string;
  can_pay: boolean;
  pay_url?: string;
}

export interface GuestOrderItem {
  id: string;
  title?: string | null;
  variant_id?: string | null;
  quantity: number;
  unit_price?: number | null;
  total?: number | null;
}

export interface GuestOrderTracking {
  order_id: string;
  display_id: number | string | null;
  status: string;
  payment_status: string;
  operational_status: OperationalStatus;
  order_kind: OrderKind;
  fulfillment_type: FulfillmentType;
  location_id: string | null;
  location?: {
    id: string;
    slug: string;
    name: string;
    address: string;
    phone: string;
  } | null;
  requested_date: string | null;
  requested_time: string | null;
  customer_name: string | null;
  customer_email: string;
  customer_phone: string | null;
  order_notes: string | null;
  shipping_address?: {
    address_1?: string | null;
    postal_code?: string | null;
    city?: string | null;
  } | null;
  items: GuestOrderItem[];
  total: number | null;
  currency_code: string;
  created_at: string;
  paid_at: string | null;
  vite_status_meaning: ViteStatusMeaning;
}
```

---

## 5. Summary Checklist for Frontend Team

- [ ] Add polling (10–15s interval) on the `/track` page while status is non-terminal.
- [ ] Render visual status stepper reflecting pickup vs delivery states.
- [ ] Show "Pay Now" CTA banner when `operational_status === "accepted"`.
- [ ] Handle `/checkout/pay?order_id=...` route and redirect to `/track` on payment success.
- [ ] Display restaurant notes / rejection reasons when applicable.
