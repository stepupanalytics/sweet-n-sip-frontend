# Feature 4 — Menu availability (Vite frontend)

Backend Feature 4 is done. This is the **storefront-only** delta on top of Feature 3 (`GET /store/menu`). Do **not** build Admin, Redis, or a second catalog API.

Staff toggle availability in Medusa Admin. The storefront must **show** unavailable dishes and **block** purchase in the UI. The backend already rejects add-to-cart and complete-cart if a dish is unavailable (including items already in an old cart). The UI is not the security boundary.

---

## What changed on the API

Same endpoint as Feature 3:

- `GET /store/menu?locale=en|nl`
- Header: `x-publishable-api-key` (unchanged)

Each item now includes **`available: boolean`**.

```ts
type StoreMenuItem = {
  id: string;
  variant_id: string;
  name: string;
  description: string;
  price: number; // EUR as stored, e.g. 19.95 — never divide by 100
  currency_code: string; // "eur"
  available: boolean; // NEW
};
```

Rules:

- `available: true` (or missing on a stale client type) → treat as orderable.
- `available: false` → still render on the menu; do **not** hide or omit it.
- Unpublished products are not in this payload (backend already filters them).

Admin routes (`GET /admin/menu-items`, `POST /admin/menu-items/:id/availability`) are **staff-only**. Do not call them from Vite.

---

## What to implement

### 1. Types / SDK mapping

Extend the Feature 3 menu types with `available: boolean`. Default to `true` only if you must tolerate an old cached response without the field.

### 2. Menu UI

For each dish:

- If `available === true`: current Feature 3 behavior (add to cart enabled).
- If `available === false`:
  - Keep name, description, price visible.
  - Disable add-to-cart (and qty steppers that would add).
  - Show a clear **Unavailable** / **Niet beschikbaar** state (EN / NL). Do not use “86” or US kitchen slang.
  - Do not grey-out so hard that the item looks deleted; customers should still see it exists.

Do **not** move unavailable items into a separate “unavailable” category on the customer menu. Keep them in their real category. (Admin has a top group; the storefront should not copy that.)

### 3. Cart / checkout UX (if Feature 3 already adds to a Medusa cart)

When add/update/complete fails because the dish became unavailable, the backend returns **400** with a message like `Unavailable: <dish name>`.

Handle that:

- Show the error to the user (toast or inline).
- Refresh `GET /store/menu` so the dish flips to unavailable in the UI.
- If that line is already in the cart: allow **remove**; do not allow increase qty. Offer to remove unavailable lines.

If you have not wired native cart yet (Feature 5), still disable add on `available === false` so you do not queue dead items locally.

### 4. Stale menu after staff toggle

Backend Redis cache for `/store/menu` is invalidated when staff toggles. The **browser** may still hold Feature 3 in-memory/local cache.

- Do not cache the menu for a long time on the client.
- Refetch menu on: page load, locale change, window focus / returning to the menu route, and after a cart availability error.
- Short TTL (e.g. 30–60s) is fine if you already cache; do not keep a 1h frontend cache of the menu.

### 5. i18n

| EN                                 | NL                                        |
| ---------------------------------- | ----------------------------------------- |
| Unavailable                        | Niet beschikbaar                          |
| This dish is currently unavailable | Dit gerecht is momenteel niet beschikbaar |
| Remove from cart                   | Verwijderen uit winkelwagen               |

---

## Out of scope for this pass

- Admin availability page
- Calling `/admin/*` from the storefront
- Guest session cookies / Feature 5 cart APIs (unless you already use native `POST /store/carts/...`)
- Checkout contact, Mollie, order tracking
- Changing prices, categories, or locale handling from Feature 3

---

## How to verify

1. Load the menu: every item has `available` in the network response.
2. In Medusa Admin (`/app` → **Menu availability**), switch one dish **off**.
3. Refresh or refocus the Vite menu: that dish stays listed, marked unavailable, add button disabled.
4. If cart exists: adding that `variant_id` fails with 400; UI shows an error.
5. Switch the dish **on** in Admin; after refetch it is orderable again.

---

## Backend reference

Details and curl: `apps/backend/src/api/README.md` (Store menu + Menu availability).
