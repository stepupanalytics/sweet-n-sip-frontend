# Menu Fetching & Location-First Menu (Feature 3) — Frontend Update Guide

> **Focus:** This document outlines how to **update your existing frontend** for Feature 3 revisions. You do not need to rebuild the frontend from scratch — follow the delta guide below to adjust existing API calls, location state, and menu item components.

---

## What Changed (Delta from v1)

| Area                        | Previous Version (v1)                   | Updated Version (Feature 3 Revision)                                                                |
| --------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Location Strategy**       | Global catalog (no location selection). | **Location-first**: user selects a location (West, De Pijp, Zuidas) **before** viewing the menu.    |
| **Locations API**           | Not used / hardcoded.                   | `GET /store/locations` returns all active stock locations.                                          |
| **`GET /store/menu` Query** | `?locale=en`                            | **`?location_id=<sloc_id>&locale=en`** (`location_id` is **mandatory**).                            |
| **Response Payload**        | `{ locale, categories: [...] }`         | Includes top-level **`location_id`**, **`location_slug`**, and item-level **`available: boolean`**. |
| **Availability**            | Omitted / always assumed available.     | Per-location availability flag (`item.available`). Unavailable items must be disabled in UI.        |
| **Brand / Demo**            | Belqees                                 | **Mima** (demo restaurant with 3 Amsterdam locations).                                              |

---

## 1. Auth & Base Configuration

Every `/store/*` request must include the publishable API key header:

```http
x-publishable-api-key: pk_...
```

- **Header Name:** `x-publishable-api-key`
- **Source:** Defined in your frontend constants / env (e.g. `VITE_MEDUSA_PUBLISHABLE_KEY` or `Belqees_Storefront_X_Publishable_Api_Key`).
- **Base URL (Local):** `http://localhost:9000`
- **Guest Auth:** No login, cookies, or JWT required for browsing.

---

## 2. Prerequisite API: `GET /store/locations`

Call this endpoint to populate the restaurant location selector.

| Property   | Value                   |
| ---------- | ----------------------- |
| **Method** | `GET`                   |
| **Path**   | `/store/locations`      |
| **Auth**   | `x-publishable-api-key` |
| **Params** | None                    |

### 200 Response Body

```json
{
  "locations": [
    {
      "id": "sloc_01J...",
      "slug": "west",
      "name": "West",
      "address": "Jan Pieter Heijestraat 180",
      "postal_code": "1054 MN",
      "city": "Amsterdam",
      "country_code": "nl",
      "phone": "+31202373630",
      "hours": "Monday–Sunday 11:30–21:30"
    },
    {
      "id": "sloc_02J...",
      "slug": "de-pijp",
      "name": "De Pijp",
      "address": "Ceintuurbaan 326",
      "postal_code": "1075 GM",
      "city": "Amsterdam",
      "country_code": "nl",
      "phone": "+31202236980",
      "hours": "Monday–Sunday 11:30–21:30"
    },
    {
      "id": "sloc_03J...",
      "slug": "zuidas",
      "name": "Zuidas",
      "address": "Arnold Schönberglaan 7",
      "postal_code": "1082 MJ",
      "city": "Amsterdam",
      "country_code": "nl",
      "phone": "+31202614879",
      "hours": "Monday–Sunday 11:30–21:30"
    }
  ]
}
```

---

## 3. Primary API: `GET /store/menu`

Used for loading the menu page scoped to the selected location and locale.

| Property              | Value                                                                   |
| --------------------- | ----------------------------------------------------------------------- |
| **Method**            | `GET`                                                                   |
| **Path**              | `/store/menu`                                                           |
| **Auth**              | `x-publishable-api-key`                                                 |
| **Query Parameters**  | `location_id` (**Required**), `locale` (_Optional_, defaults to `"en"`) |
| **Header (Optional)** | `x-medusa-locale` (`locale` query param takes precedence)               |

### Query Parameters

| Parameter     | Type     | Required? | Notes                                                           |
| ------------- | -------- | --------- | --------------------------------------------------------------- |
| `location_id` | `string` | **Yes**   | Stock location id from `/store/locations` (e.g. `sloc_01J...`). |
| `locale`      | `string` | No        | `"en"` (default) or `"nl"`. Other locales return `400`.         |

### Example Request

```ts
const res = await fetch(
  `${BACKEND_URL}/store/menu?location_id=${selectedLocationId}&locale=${locale}`,
  {
    headers: {
      "x-publishable-api-key": PUBLISHABLE_KEY,
    },
  }
);
const menuData = await res.json();
```

### 200 Response Body

```json
{
  "location_id": "sloc_01J...",
  "location_slug": "west",
  "locale": "nl",
  "categories": [
    {
      "id": "pcat_01J...",
      "handle": "starters",
      "name": "Voorgerechten",
      "items": [
        {
          "id": "prod_01J...",
          "variant_id": "variant_01J...",
          "name": "Sambosa Vlees",
          "description": "Krokante deegkussentjes gevuld met gekruid lamsgehakt",
          "price": 6.5,
          "currency_code": "eur",
          "available": true
        },
        {
          "id": "prod_02J...",
          "variant_id": "variant_02J...",
          "name": "Moutabal",
          "description": "Gegrilde auberginedip met tahin en granaatappel",
          "price": 7.0,
          "currency_code": "eur",
          "available": false
        }
      ]
    }
  ]
}
```

### Field Reference

- **`location_id`** / **`location_slug`**: The stock location this menu and availability are scoped to.
- **`locale`**: The active language (`"en"` or `"nl"`).
- **`categories`**: Array of category objects sorted by rank.
- **`items[].id`**: Medusa product ID.
- **`items[].variant_id`**: Medusa variant ID (use this ID when adding to cart).
- **`items[].price`**: Price in EUR as a direct decimal number (e.g. `6.50` or `19.95`), **not in cents**.
- **`items[].available`**: **`true`** if available at this location; **`false`** if 86'd / sold out at this location.

---

## 4. Step-by-Step Update Guide for Existing Frontend

Follow these specific updates to adapt your current frontend implementation:

### Step 1: Update API Service Functions

Update your API utility function (e.g. in `api/menu.js` or `services/medusa.ts`) to accept `locationId`:

```diff
- export async function fetchMenu(locale = "en") {
-   const res = await fetch(`${BACKEND_URL}/store/menu?locale=${locale}`, {
+ export async function fetchMenu(locationId, locale = "en") {
+   if (!locationId) {
+     throw new Error("locationId is required to fetch the menu");
+   }
+   const res = await fetch(
+     `${BACKEND_URL}/store/menu?location_id=${locationId}&locale=${locale}`,
+     {
        headers: { "x-publishable-api-key": PUBLISHABLE_KEY }
      }
    );
+   if (!res.ok) {
+     const error = await res.json().catch(() => ({}));
+     throw new Error(error.message || `Failed to fetch menu (${res.status})`);
+   }
    return res.json();
  }

+ export async function fetchLocations() {
+   const res = await fetch(`${BACKEND_URL}/store/locations`, {
+     headers: { "x-publishable-api-key": PUBLISHABLE_KEY }
+   });
+   return res.json();
+ }
```

### Step 2: Manage Selected Location State

Store the currently selected location in your global/context state or local storage:

- **Initial Load:** If no location is selected, prompt user with a location picker modal or default to the first location from `GET /store/locations`.
- **Persist Selection:** Store `{ id, slug, name }` in `localStorage` under a key like `mima_selected_location`.
- **Location Switching:** When user changes location:
  1. Update `selectedLocation` in state/localStorage.
  2. Re-fetch menu with `fetchMenu(newLocation.id, locale)`.
  3. **Important:** Clear or prompt to reset items in the cart, because cart items are bound to a single stock location.

### Step 3: Update Menu Page / Hook

Update the component or hook that fetches the menu so it triggers whenever `locationId` or `locale` changes:

```ts
useEffect(() => {
  if (!selectedLocation?.id) return;

  setIsLoading(true);
  fetchMenu(selectedLocation.id, locale)
    .then(data => {
      setMenu(data);
      setIsLoading(false);
    })
    .catch(err => {
      setError(err.message);
      setIsLoading(false);
    });
}, [selectedLocation?.id, locale]);
```

### Step 4: Handle Item Availability in Menu Cards

Update your MenuItem card component to check `item.available`:

```tsx
function MenuItemCard({ item, onAddToCart }) {
  const isAvailable = item.available !== false;

  return (
    <div className={`menu-card ${!isAvailable ? "opacity-60" : ""}`}>
      <h4>{item.name}</h4>
      <p>{item.description}</p>
      <span className="price">€{item.price.toFixed(2)}</span>

      {!isAvailable ? (
        <span className="badge-sold-out">Sold Out</span>
      ) : (
        <button onClick={() => onAddToCart(item)}>Add to Cart</button>
      )}
    </div>
  );
}
```

---

## 5. Error Handling Matrix

| Status Code               | Cause                                                              | Frontend Action                                                         |
| ------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| **`400 Bad Request`**     | Missing `location_id` or invalid `locale`.                         | Ensure `location_id` is passed and locale is `"en"` or `"nl"`.          |
| **`400 Bad Request`**     | Missing or invalid `x-publishable-api-key`.                        | Check `.env` / constants publishable key configuration.                 |
| **`404 Not Found`**       | Unknown `location_id` (e.g. stale ID from previous database seed). | Clear saved location in `localStorage` and re-fetch `/store/locations`. |
| **`500 / Network Error`** | Server or connectivity issue.                                      | Display retry button; do not treat menu as empty.                       |

---

## 6. Caching Notes

- The backend caches responses in Redis per `(locale, location_id)` pair for fast delivery.
- Availability toggles in Admin automatically invalidate the cache for that specific location.
- Language change or location switch will hit their respective cache keys or compute fresh data seamlessly.
