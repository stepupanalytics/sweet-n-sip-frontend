# Menu fetching (Feature 3) — frontend guide

Scope: **read the restaurant menu only**. No cart, checkout, login, or availability toggle yet (those are later features).

The Vite app should call the **custom store menu API**. Native Medusa product endpoints still exist for debugging; do not stitch them together to render the menu.

Base URL (local): `http://localhost:9000`  
Production backend: `https://app.belqees.nl` (same host as Admin; store routes are `/store/...`)

CORS is already set for the Vite origins (`http://localhost:5173`, `http://localhost:4173`, `https://belqees.nl`, `https://www.belqees.nl`). Browser calls from those origins are allowed.

---

## Auth: publishable API key (required)

Every `/store/*` request must send:

```http
x-publishable-api-key: pk_...
```

Get the token from Medusa Admin → **Settings → Publishable API Keys** (seeded as “Belqees Storefront”). On the Vite app it lives in `constants.js` as **`Belqees_Storefront_X_Publishable_Api_Key`**. Send that value as the `x-publishable-api-key` header. Never use Admin login cookies or secret API keys on the storefront.

There is **no customer signup/login**. Guests do not send JWT.

If you use `@medusajs/js-sdk`, configure `publishableKey` once; the SDK adds the header. For a custom route, call `sdk.client.fetch("/store/menu")` (not bare `fetch()` without the header).

---

## Primary API: `GET /store/menu`

Use this for the menu page.

|                   |                                                                          |
| ----------------- | ------------------------------------------------------------------------ |
| Method            | `GET`                                                                    |
| Path              | `/store/menu`                                                            |
| Auth              | `x-publishable-api-key`                                                  |
| Query             | `locale` (optional)                                                      |
| Header (optional) | `x-medusa-locale` (same meaning as `locale`; query wins if both are set) |

### Locale

| Send            | Backend uses                             |
| --------------- | ---------------------------------------- |
| omitted / empty | `en` (English is the stored source)      |
| `en`, `en-US`   | `en`                                     |
| `nl`, `nl-NL`   | `nl` (Dutch from Feature 2 translations) |
| anything else   | `400` — `locale must be en or nl`        |

When the user switches language, request again with the new `locale`. The payload is already translated (`name`, `description`, category `name`).

### Example

```bash
curl "http://localhost:9000/store/menu?locale=nl" \
  -H "x-publishable-api-key: pk_..."
```

```ts
import { Belqees_Storefront_X_Publishable_Api_Key } from "./constants.js";

const res = await fetch(`${import.meta.env.VITE_MEDUSA_BACKEND_URL}/store/menu?locale=${locale}`, {
  headers: { "x-publishable-api-key": Belqees_Storefront_X_Publishable_Api_Key },
});
const menu = await res.json();
```

`locale` on the frontend should be `"en"` or `"nl"`.

### 200 body

```json
{
  "locale": "nl",
  "categories": [
    {
      "id": "pcat_...",
      "handle": "starters",
      "name": "...",
      "items": [
        {
          "id": "prod_...",
          "variant_id": "variant_...",
          "name": "...",
          "description": "...",
          "price": 19.95,
          "currency_code": "eur"
        }
      ]
    }
  ]
}
```

How to use the fields:

- **`categories`** — render sections in this order (already ranked).
- **`categories[].id` / `handle` / `name`** — section heading; `handle` is stable for anchors/keys.
- **`items[].id`** — Medusa **product** id. Keep it for later add-to-cart (Feature 5).
- **`items[].variant_id`** — Medusa **variant** id. Cart line items use this, not the product id.
- **`name` / `description`** — display copy in the requested locale.
- **`price`** — number as stored (`19.95`), **not cents**. Display as EUR; do not divide/multiply by 100.
- **`currency_code`** — `"eur"`.

Empty catalog is still `200`: `{ "locale": "en", "categories": [] }`. Show an empty state; it is not an error.

### What is _not_ in the payload (Feature 3)

- No `available` / sold-out flag. Unpublished items are simply omitted. Feature 4 will add an explicit flag.
- No images, allergens extra fields, or admin-only data.
- No pagination. The full menu is one response.

### Errors

| Situation                          | Status | Frontend                                   |
| ---------------------------------- | ------ | ------------------------------------------ |
| Missing or invalid publishable key | `400`  | Config bug; do not retry as a user error   |
| Invalid `locale`                   | `400`  | Fix the locale you send (`en` / `nl` only) |
| Network / 5xx                      | —      | Retry; do not assume the menu is empty     |

Error bodies are Medusa JSON (`message` / `type`), not stack traces. Do not log secrets from failed responses.

---

## Caching (backend only)

`GET /store/menu` may be cached in Redis per locale (`en` / `nl`) for about an hour. You do not call Redis. Treat the API as a normal GET:

- After a language switch, call again with the new `locale` (different cache key).
- Do not expect instant menu edits in Admin to show up immediately until Feature 4 invalidates the cache. A hard refresh still hits the same cached payload until TTL or invalidation.

If Redis is down, the backend still returns the menu from the database.

---

## Native product APIs (optional / debug)

These are Medusa built-ins. The Vite **menu UI should not depend on them**. They need the same publishable key and optional `locale`.

- `GET /store/products` — paginated products (variants, prices arrays).
- `GET /store/products/:id` — one product.
- `GET /store/product-categories` — categories only.

Docs: https://docs.medusajs.com/api/store

---

## Suggested frontend flow (Feature 3)

1. Import `Belqees_Storefront_X_Publishable_Api_Key` from `constants.js` and send it as `x-publishable-api-key`.
2. Keep UI locale as `en` | `nl`.
3. On menu page load (and on language change): `GET /store/menu?locale=...`.
4. Render `categories` → `items` (name, description, formatted EUR price).
5. Persist `id` and `variant_id` on each card so Feature 5 can add to cart without another menu fetch.

Do **not**: customer login, Admin `/admin/*` from the storefront, or invent a second menu from `MenuData.js` on the client.
