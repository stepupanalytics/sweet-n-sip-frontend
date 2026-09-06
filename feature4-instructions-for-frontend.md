# Feature 4 — Menu Availability per Location (Vite frontend)

Backend Feature 4 is revised and complete. This guide instructs the frontend agent on **updating existing code and files** in the Vite storefront to support **per-location menu availability** on top of Feature 3.

> [!NOTE]
> Do not scaffold a new project or create duplicate files. Update your existing menu fetching, TypeScript types, dish components, and cart state to incorporate location-scoped availability.

---

## 1. What changed on the API

### Endpoint: `GET /store/menu`

- **Query Parameters:**
  - `location_id` (**REQUIRED**): The stock location ID chosen by the user (from `GET /store/locations`).
  - `locale` (optional): `en` | `nl` (defaults to `en`).
- **Headers:** `x-publishable-api-key` (required).
- **Errors:**
  - `400`: Missing `location_id` or invalid `locale`.
  - `404`: Unknown `location_id`.

### Response Payload:

```ts
export type StoreMenuItem = {
  id: string;
  variant_id: string;
  name: string;
  description: string;
  price: number; // EUR as stored, e.g. 19.95 — never divide by 100
  currency_code: string; // "eur"
  available: boolean; // Computed for the requested location_id
};

export type StoreMenuCategory = {
  id: string;
  handle: string;
  name: string;
  items: StoreMenuItem[];
};

export type StoreMenuResponse = {
  location_id: string;
  location_slug: string; // "west" | "de-pijp" | "zuidas"
  locale: string;
  categories: StoreMenuCategory[];
};
```

---

## 2. Files to Update in the Frontend

### A. API / Types (`src/types/menu.ts` or `src/lib/api.ts`)

**Update existing types and menu fetching function:**

1. Ensure `StoreMenuItem` includes `available: boolean`.
2. Ensure `StoreMenuResponse` includes `location_id: string` and `location_slug: string`.
3. Update `fetchMenu(locationId: string, locale?: string)` to pass `location_id` in the query string:
   ```ts
   // GET /store/menu?location_id=${locationId}&locale=${locale}
   ```

---

### B. Dish Card / Menu Item Component (`src/components/DishCard.tsx` or equivalent)

**Update existing dish card component:**

1. **When `item.available === true`:**
   - Standard behavior: Add to Cart button enabled, quantity selectors active.
2. **When `item.available === false`:**
   - Keep dish image, title, description, and price visible.
   - Disable the **Add to Cart** button and quantity steppers.
   - Display a distinct **"Unavailable"** / **"Niet beschikbaar"** badge or status overlay.
   - Do not hide or remove the dish from its category.
   - Avoid aggressive greying-out so guests can still see the dish exists.

---

### C. Cart State & Location Switcher (`src/context/CartContext.tsx` or `src/store/cart.ts`)

**Update existing cart and location management:**

1. **Cart location binding:**
   - The frontend cart is scoped to the currently selected `location_id`.
2. **Location switching:**
   - When the user switches to a different location (e.g. from _West_ to _De Pijp_):
     - Refetch the menu for the new `location_id`.
     - Check existing items in the cart against the new menu's availability.
     - If an item in the cart is marked `available: false` at the new location, display a warning or remove/flag the item with an alert (e.g., _"Lamb Kabsa is unavailable at De Pijp and was removed from your cart"_).
3. **Cart display:**
   - If an unavailable item is in the cart, disable checkout, prevent increasing quantity, and provide a quick action to remove the item.

---

### D. i18n Translations (`src/locales/en.json` & `src/locales/nl.json` or equivalent)

**Add/update localization keys:**

| Key / Context               | EN                                                               | NL                                                                             |
| --------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `dish.unavailable`          | Unavailable                                                      | Niet beschikbaar                                                               |
| `dish.currentlyUnavailable` | Currently unavailable at this location                           | Momenteel niet beschikbaar op deze locatie                                     |
| `cart.itemUnavailable`      | Some items in your cart are no longer available at this location | Sommige artikelen in uw winkelwagen zijn niet meer beschikbaar op deze locatie |
| `cart.removeUnavailable`    | Remove unavailable items                                         | Niet-beschikbare artikelen verwijderen                                         |

---

## 3. Cache & Refetching Behavior

- Redis cache for `/store/menu` on the backend is tagged per location (`store-menu:${location_id}`).
- When restaurant staff toggles a dish in Admin for West, only the West menu cache is invalidated.
- **Frontend Refetch triggers:**
  - On location change.
  - On locale change.
  - When returning / focusing on the menu page.
  - When receiving a `400` availability error during checkout / cart operations.

---

## 4. How to Verify

1. **Location-Scoped Availability:**
   - In Admin (`http://localhost:9000/app` → **Menu availability**):
     - Select tab **West** and switch dish `prod_...` (e.g., _Kabsa_) **OFF**.
     - Leave tab **De Pijp** with the dish **ON**.
2. **Frontend check:**
   - On Vite (`http://localhost:5173`):
     - Select **West**: _Kabsa_ shows as **Unavailable** and cannot be added to cart.
     - Switch location to **De Pijp**: _Kabsa_ shows as **Available** and can be added to cart.
3. **Cart warning check:**
   - Add an item at De Pijp, then switch location to West (where it is 86'd): verify the UI flags the item or prevents checkout until resolved.
