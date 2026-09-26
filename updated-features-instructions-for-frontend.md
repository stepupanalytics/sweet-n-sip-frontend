# Mima menu update: frontend (Vite) instructions

This file tells the Vite app what changed in the backend API with the Mima menu update, and what the app must change to use it. Every shape below is what the backend returns today.

The backend now serves the new Mima menu, with a "build your own" meal builder, per-location availability for builder choices, priced and nutrition-stamped order lines, and an order-level nutrition total.

Read sections 1 to 6 in order. Section 8 is the frontend checklist.

## 0. Ground rules (unchanged from Plan 3)

- Every store route needs the `x-publishable-api-key` header.
- Prices are **EUR amounts**, not cents. `11.5` means EUR 11.50. Do not divide by 100.
- The client **never sends a price**. The backend prices every line. Any `unit_price` the client sends is stripped.
- Slots, `order_kind` (`today` | `scheduled`), `fulfillment_type` (`pickup` | `delivery`), tracking cookies, the pay guard, and `operational_status` / `vite_status_meaning` work exactly as before.
- There is no server cart. The cart lives in the Vite app until `POST /store/checkout/step-1`.
- Errors come back as `{ type, message }` (sometimes with `code`). Show `message` to the guest. `INVALID_DATA` and `NOT_ALLOWED` are both HTTP **400**, and `NOT_FOUND` is **404**.

---

## 1. Menu: `GET /store/menu`

### Request

```
GET /store/menu?location_id=<stock location id or slug>&locale=en
```

- `location_id` is required. Use the `id` (or `slug`) from `GET /store/locations`.
- `locale` is optional: `en` or `nl`. `nl` is still accepted, but it returns the **same English copy** for now (Dutch is a pending follow-up). Keep sending the guest's locale.

### Responses

| Status | When                                             | Body                                                                       |
| ------ | ------------------------------------------------ | -------------------------------------------------------------------------- |
| 200    | OK                                               | `StoreMenuResponse` (below)                                                |
| 400    | missing `location_id`, or `locale` not `en`/`nl` | `{ type: "invalid_data", message: "locale must be en or nl" }`             |
| 404    | unknown location                                 | `{ type: "not_found", message: "Unknown restaurant location" }`            |
| 503    | the menu has not been imported yet               | `{ type: "menu_unavailable", message: "The menu is not set up yet: ..." }` |

For a 503, show a "menu is being set up, try again later" state. Do not show an empty menu.

### 200 shape

```ts
type Nutrition = {
  calories: number;
  protein: number;
  carbs: number; // the key is "carbs", not "carbohydrates"
  sugar: number;
  fat: number;
  saturatedFat: number;
  fiber: number;
  salt: number;
};

type IngredientLine = {
  ingredient_id: string;
  name: string;
  grams: number;
  quantity: string; // display text, e.g. "1 spoon", "4 pcs"
};

type StoreMenuResponse = {
  location_id: string; // resolved stock location id, even if you sent a slug
  location_slug: string;
  locale: "en" | "nl";
  categories: StoreMenuCategory[];
  info: { dietary_note: string; dietary_contact_note: string } | null;
  diet_tag_legend: Record<string, { id: string; kind: "diet" | "faith" | "allergen" }> | null;
  ingredients: Array<{
    id: string;
    name: string;
    unit: string; // "g"
    description: string | null;
    nutrition_per_100: Nutrition | null;
  }> | null;
  meal_builder: MealBuilder | null; // section 1.2
};

type StoreMenuCategory = {
  id: string;
  handle: "build-your-own" | "mezzes" | "soup" | "desserts" | "drinks" | "add-ons";
  name: string; // "build your own" is lowercase in the data. Title-case it for display if you like.
  items: StoreMenuItem[];
};

type StoreMenuItem = {
  id: string; // product_id to send at checkout
  handle: string; // e.g. "flatbread-falafel", "coca-cola", "feta"
  variant_id: string; // variant_id to send at checkout
  name: string;
  description: string;
  price: number; // EUR
  currency_code: "eur";
  available: boolean; // for this location
  // Card fields. Any of them can be null.
  menu_name: string | null;
  category: string | null; // display label, e.g. "Flatbreads", "Pita's", "Bowls", "Mezzes"
  group: string | null;
  nutrition: Nutrition | null;
  nutrition_per_100: Nutrition | null;
  nutrition_source: string | null;
  total_grams: number | null;
  diet: string[] | null; // keys into diet_tag_legend
  faith: string[] | null;
  allergens: string[] | null;
  tags: string[] | null;
  ingredients: IngredientLine[] | null;
  base_options: unknown[] | null; // bowl products only. Do NOT use it for builder availability (see 1.3).
  variants: unknown[] | null; // pita products only. Do NOT use it for builder availability.
  options: unknown[] | null;
};
```

- Categories come in rank order: `build-your-own`, `mezzes`, `soup`, `desserts`, `drinks`, `add-ons`.
- Items inside a category are sorted by `name`, A to Z.
- `build-your-own` holds the **12 finished dishes** (`flatbread-*`, `pita-*`, `bowl-*` for chicken, falafel, sabich, cauliflower). These are what you check out, but the guest builds them through `meal_builder`.
- `add-ons` holds the 10 add-ons **and** the 3 sauces as products. A guest can buy them on their own as single items, or pick them as extras inside a build.
- Many single items have `nutrition: null` and only `nutrition_per_100` (for example `mezzes-pita`, most add-ons). Treat `nutrition: null` as "no per-portion nutrition". Do not compute it from `nutrition_per_100`.

### 1.2 `meal_builder` shape

`meal_builder` is the recipe book for "build your own". Every choice in it carries `available` for the requested location.

```ts
type MealBuilder = {
  name: string; // "Build Your Meal"
  step_1: { name: string; bases: Base[] }; // "Pick one"
  step_2: { name: string; description: string; note: string; mains: Main[] }; // "Choose your main"
  step_3: { name: string; addons: Extra[]; extra_sauces: Extra[] }; // "Final touch"
};

type Base = {
  id: "flatbread" | "pita" | "bowl";
  name: string;
  description: string;
  available: boolean;
  ingredient_ids?: string[];
  // pita only: pita types, for display. Each has available.
  variants?: Array<{
    id: "regular" | "wholewheat";
    name: string;
    available: boolean;
    [k: string]: unknown;
  }>;
  // bowl only: display info. NOT the bowl fillings you send (see gotcha below).
  pricing?: unknown;
  components?: unknown[];
};

type Main = {
  id: "green-falafel" | "grilled-chicken" | "cauliflower-shawarma" | "aubergine-sabich";
  recipe_key: string;
  name: string; // "Green falafel"
  recipe_name: string;
  description: string;
  prices: { flatbread: number; pita: number; bowl: number };
  composed: {
    flatbread: ComposedFlatbread;
    pita: ComposedPita;
    bowl: ComposedBowl;
  };
};

type ComposedFlatbread = {
  id: string; // product handle, e.g. "flatbread-falafel"
  price: number;
  total_grams: number;
  nutrition: Nutrition;
  diet: string[] | null;
  faith: string[] | null;
  allergens: string[] | null;
  tags: string[] | null;
  ingredients: IngredientLine[];
};

type ComposedPita = {
  id: string; // "pita-falafel"
  price: number; // same for both pita types
  description: string;
  variants: PitaVariant[]; // nutrition lives here, not on ComposedPita
};

type PitaVariant = {
  id: "regular" | "wholewheat";
  name: string;
  available: boolean;
  ingredient_id: string;
  total_grams: number;
  nutrition: Nutrition;
  diet: string[] | null;
  faith: string[] | null;
  allergens: string[] | null;
  tags: string[] | null;
  ingredients: IngredientLine[];
  note: string | null;
};

type ComposedBowl = {
  id: string; // "bowl-falafel"
  price: number; // fallback price
  included_in_price: boolean;
  toppings_grams: number;
  toppings_nutrition: Nutrition; // toppings only. Not the dish total.
  toppings: IngredientLine[];
  base_options: BowlOption[]; // the fillings. A bowl needs one.
};

type BowlOption = {
  id:
    | "hummus"
    | "lettuce"
    | "mudardara"
    | "hummus-lettuce"
    | "hummus-mudardara"
    | "mudardara-lettuce";
  label: string;
  available: boolean;
  included_in_price: boolean;
  surcharge: number;
  price: number; // full bowl price with this filling
  total_grams: number;
  nutrition: Nutrition; // full dish nutrition with this filling
  diet: string[] | null;
  faith: string[] | null;
  allergens: string[] | null;
  tags: string[] | null;
  ingredients: IngredientLine[];
};

type Extra = {
  id: string; // equals the product handle in the "add-ons" category
  name: string;
  description: string;
  price: number;
  available: boolean; // from that product. No product means false.
  ingredient_id: string | null;
  nutrition: Nutrition | null;
  nutrition_per_100: Nutrition | null;
  nutrition_source: string | null;
  diet: string[] | null;
  faith: string[] | null;
  allergens: string[] | null;
  tags: string[] | null;
};
```

Extras today:

- `step_3.addons`: `romaine-lettuce`, `parsley`, `fresh-mint`, `pickled-onions`, `pickled-cabbage`, `mediterranean-pickles`, `shifka-peppers`, `feta`, `eggs`, `pomegranate-seeds`
- `step_3.extra_sauces`: `amba`, `hot-sauce`, `tarator`

Read these lists from the response. Do not hardcode them.

### 1.3 Availability: what to disable

A missing flag means available. Disable a choice when:

| Choice                 | Flag to read                                                                                                         |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Base                   | `meal_builder.step_1.bases[].available`                                                                              |
| Pita type              | `main.composed.pita.variants[].available` (the same flag is also on `step_1.bases[pita].variants[]`)                 |
| Bowl filling           | `main.composed.bowl.base_options[].available`                                                                        |
| Main for a chosen base | the finished dish product: the `build-your-own` item whose `handle === main.composed[base].id`. Use its `available`. |
| Add-on / sauce         | `step_3.addons[].available` / `step_3.extra_sauces[].available`                                                      |
| Single item            | `StoreMenuItem.available`                                                                                            |

The product card fields `base_options` / `variants` on bowl and pita products do **not** carry availability. Always use `meal_builder`.

The menu is cached per location. The cache clears when an admin toggles availability, so a fresh `GET /store/menu` has current flags. Refetch the menu when the guest enters checkout, and again after a checkout "unavailable" error.

### 1.4 Gotchas

- **Bowl filling ids come from `composed.bowl.base_options[].id`.** `step_1.bases[bowl].components[]` is display-only and uses different ids (for example `romaine-lettuce` rather than `lettuce`). Never send a `components` id as `bowl_base_id`.
- **Pita nutrition comes from the pita type.** `composed.pita` has no `nutrition`. Use `composed.pita.variants[selected].nutrition`.
- **Bowl nutrition comes from the filling.** The bowl product's `nutrition`, and `composed.bowl.toppings_nutrition`, are toppings only. Use `composed.bowl.base_options[selected].nutrition`.

---

## 2. Build your own: from choices to a cart line

### 2.1 Flow

1. **Base**: pick from `step_1.bases` (`flatbread` | `pita` | `bowl`).
2. **Main**: pick from `step_2.mains`. The dish is `composed = main.composed[base_id]`.
3. **Pita type** (pita only): pick from `composed.variants`. It is required.
   **Bowl filling** (bowl only): pick from `composed.base_options`. It is required.
   Flatbread has neither.
4. **Extras** (optional): any number of `step_3.addons` and `step_3.extra_sauces`. Each id can be picked at most once.
5. **Find the product to send**: `product = categories.find(c => c.handle === "build-your-own").items.find(i => i.handle === composed.id)`. Send `product.id` as `product_id` and `product.variant_id` as `variant_id`.

### 2.2 Price shown to the guest

```
dish price  = flatbread: composed.price
              pita:      composed.price           (the pita type does not change it)
              bowl:      selectedFilling.price ?? composed.price
unit price  = dish price + sum(price of each selected add-on and sauce)
line total  = unit price * quantity
```

This is exactly how the backend prices the line. Example: falafel pita (11.5) + feta (1) + tarator (1) = `13.5` per dish.

### 2.3 Nutrition shown for a build

```
flatbread: composed.nutrition,                          composed.total_grams
pita:      composed.variants[selected].nutrition,       .total_grams
bowl:      composed.base_options[selected].nutrition,   .total_grams
```

**Do not add extras' nutrition.** The saved order line has `nutrition_includes_extras: false`. If you show anything about extras' nutrition, label it as not included in the total.

### 2.4 Cart line shape (client side, suggested)

```ts
type CartLine = {
  product_id: string;
  variant_id: string;
  quantity: number;
  build?: {
    base_id: "flatbread" | "pita" | "bowl";
    pita_variant_id?: "regular" | "wholewheat"; // pita only
    bowl_base_id?: string; // bowl only
    main_id: string;
    addon_ids: string[];
    sauce_ids: string[];
  };
  // display-only fields (name, unit price, nutrition, total_grams) as you like
};
```

- Two builds of the same dish with different choices are **separate lines**. Merge quantities only when the product and the whole `build` match (compare sorted `addon_ids` / `sauce_ids`).
- **An extra can't be both in a build and a line of its own in the same order.** If a dish has `feta` as an extra, the cart must not also contain `feta` as its own line, or checkout returns 400. Stop the guest adding the second one, with a short message (for example "Feta is already on your Falafel Pita").

---

## 3. Cart nutrition while browsing

Before checkout, total the cart nutrition on the client with the same rule the backend uses for the saved order. The numbers will then match after step 1.

- Composed line: the nutrition from 2.3 for the selected base + main (+ pita type or bowl filling).
- Single line: the menu item's `nutrition`.
- Skip a line whose nutrition is `null`, and count it as skipped.
- Multiply by `quantity`.
- Never add extras' nutrition.
- Sum each key present on the objects, and round each sum to 2 decimals.

```ts
function sumNutrition(lines: Array<{ quantity: number; nutrition: Nutrition | null }>) {
  let total: Record<string, number> | null = null;
  let included = 0;
  let skipped = 0;
  for (const line of lines) {
    if (!line.nutrition) {
      skipped += 1;
      continue;
    }
    included += 1;
    total ??= {};
    for (const [key, value] of Object.entries(line.nutrition)) {
      total[key] = (total[key] ?? 0) + value * line.quantity;
    }
  }
  const nutrition = total
    ? (Object.fromEntries(
        Object.entries(total).map(([k, v]) => [k, Number(v.toFixed(2))])
      ) as Nutrition)
    : null;
  return { nutrition, nutrition_lines_included: included, nutrition_lines_skipped: skipped };
}
```

When `nutrition_lines_skipped > 0`, show a note such as "Nutrition excludes N items without data". When `nutrition` is `null`, hide the total.

---

## 4. Checkout step 1: `POST /store/checkout/step-1`

### 4.1 Request

The body is the same as Plan 3. Each `items[]` entry may now add `build`.

```ts
type CheckoutStep1Body = {
  name: string;
  email: string;
  phone: string;
  location_id: string;
  fulfillment_type: "pickup" | "delivery";
  address?: string; // required for delivery
  postal_code?: string; // required for delivery
  order_notes?: string;
  order_kind: "today" | "scheduled";
  requested_date: string;
  requested_time: string;
  items: Array<{
    product_id: string;
    variant_id: string;
    quantity: number; // integer >= 1
    build?: {
      base_id: "flatbread" | "pita" | "bowl";
      pita_variant_id?: string; // required for pita, forbidden otherwise
      bowl_base_id?: string; // required for bowl, forbidden otherwise
      main_id: string;
      addon_ids?: string[]; // defaults to []
      sauce_ids?: string[]; // defaults to []
    };
  }>;
};
```

Rules:

- A `build-your-own` product **must** have `build`. Every other product (mezze, soup, dessert, drink, add-on or sauce bought on its own) **must not**.
- `build.base_id` + `build.main_id` must point to the same dish as `product_id` / `variant_id`. For example, `pita` + `green-falafel` must be sent with the `pita-falafel` product.
- Omit `pita_variant_id` / `bowl_base_id` entirely when they don't apply. Sending `null` fails validation.
- Do not send prices. They are ignored.

### 4.2 Example

```json
{
  "name": "Youssef",
  "email": "guest@example.com",
  "phone": "+31612345678",
  "location_id": "<stock location id>",
  "fulfillment_type": "pickup",
  "order_kind": "today",
  "requested_date": "<same format as before>",
  "requested_time": "<same format as before>",
  "items": [
    {
      "product_id": "<id of pita-falafel>",
      "variant_id": "<variant_id of pita-falafel>",
      "quantity": 1,
      "build": {
        "base_id": "pita",
        "pita_variant_id": "wholewheat",
        "main_id": "green-falafel",
        "addon_ids": ["feta"],
        "sauce_ids": ["tarator"]
      }
    },
    { "product_id": "<id of coca-cola>", "variant_id": "<variant_id of coca-cola>", "quantity": 2 },
    {
      "product_id": "<id of mezzes-pita>",
      "variant_id": "<variant_id of mezzes-pita>",
      "quantity": 1
    }
  ]
}
```

### 4.3 200 response

The top level is the same as before: `order_id`, `order_kind`, `next_step` (`"payment"` for today, `"await_acceptance"` for scheduled), `fulfillment_type`, `location_id`, `operational_status: "created"`, `requested_date`, `requested_time`, `message`, and `order`.

What is new: each `order.items[]` entry has four more fields.

```ts
type OrderLine = {
  id: string;
  title: string | null; // product title, English
  variant_id: string | null;
  quantity: number;
  unit_price: number | null; // EUR, includes extras
  total: number | null;
  build: StoredBuild | null; // null for a single item
  nutrition: Nutrition | null; // saved at order time. Extras not included.
  total_grams: number | null;
  nutrition_includes_extras: boolean | null; // false for new lines, null for lines stored before this menu
};

type StoredBuild = {
  base_id: "flatbread" | "pita" | "bowl";
  pita_variant_id: string | null;
  bowl_base_id: string | null;
  main_id: string;
  addon_ids: string[];
  sauce_ids: string[];
  selections: {
    // display names, for rendering the line
    base: string; // "Pita"
    pita_variant: string | null; // "Wholewheat"
    bowl_base: string | null; // "Hummus"
    main: string; // "Green falafel"
    addons: string[]; // ["Feta"]
    sauces: string[]; // ["Tarator"]
  };
};
```

The lines saved from the example request:

```json
[
  {
    "title": "Falafel Pita",
    "quantity": 1,
    "unit_price": 13.5,
    "total": 13.5,
    "build": {
      "base_id": "pita",
      "pita_variant_id": "wholewheat",
      "bowl_base_id": null,
      "main_id": "green-falafel",
      "addon_ids": ["feta"],
      "sauce_ids": ["tarator"],
      "selections": {
        "base": "Pita",
        "pita_variant": "Wholewheat",
        "bowl_base": null,
        "main": "Green falafel",
        "addons": ["Feta"],
        "sauces": ["Tarator"]
      }
    },
    "nutrition": {
      "calories": 795,
      "protein": 29.9,
      "carbs": 85.3,
      "sugar": 9.6,
      "fat": 39.9,
      "saturatedFat": 4.9,
      "fiber": 21.9,
      "salt": 4.69
    },
    "total_grams": 456,
    "nutrition_includes_extras": false
  },
  {
    "title": "Coca-Cola",
    "quantity": 2,
    "unit_price": 2.95,
    "total": 5.9,
    "build": null,
    "nutrition": {
      "calories": 139,
      "protein": 0,
      "carbs": 35,
      "sugar": 35,
      "fat": 0,
      "saturatedFat": 0,
      "fiber": 0,
      "salt": 0
    },
    "total_grams": 330,
    "nutrition_includes_extras": false
  },
  {
    "title": "Pita",
    "quantity": 1,
    "unit_price": 2.95,
    "total": 2.95,
    "build": null,
    "nutrition": null,
    "total_grams": null,
    "nutrition_includes_extras": false
  }
]
```

(`id` and `variant_id` are left out above.)

Render a composed line as the title plus `build.selections`. For example: "Falafel Pita, Wholewheat, + Feta, + Tarator".

The step-1 `order` has **no** order-level `nutrition`. To show the saved order total right after step 1, either total `order.items` with the function in section 3 (same result), or read it from `GET /store/orders/:id` (section 6).

### 4.4 Errors

Nothing is created when any line fails, so the guest can fix the cart and retry.

| Status | `type`         | When (message examples)                                                                                                                                                                                                                   |
| ------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 400    | `invalid_data` | Schema errors: missing fields, `quantity < 1`, bad `base_id`, `null` where a string is expected, empty cart, delivery without an address or postal code                                                                                   |
| 400    | `invalid_data` | `"<name> is a build-your-own dish and needs a build."`                                                                                                                                                                                    |
| 400    | `invalid_data` | `"<name> is not a build-your-own dish and cannot take a build."`                                                                                                                                                                          |
| 400    | `invalid_data` | `"Variant does not match the <base> <main> dish."` (build and product disagree)                                                                                                                                                           |
| 400    | `invalid_data` | `"A pita build requires pita_variant_id."`, `"A pita build cannot include a bowl filling."`, `"A bowl build requires bowl_base_id."`, `"pita_variant_id is only valid for a pita base."`, `"bowl_base_id is only valid for a bowl base."` |
| 400    | `invalid_data` | `"Unknown build base or main."`, `"Unknown pita variant \"x\"."`, `"Unknown bowl filling \"x\"."`, `"Unknown add-on \"x\"."`, `"Unknown sauce \"x\"."`, `"Duplicate add-on \"x\"."`                                                       |
| 400    | `invalid_data` | `"Add-on \"x\" is not on the menu."`                                                                                                                                                                                                      |
| 400    | `invalid_data` | `"\"feta\" is sent both as its own line and as an extra on Falafel Pita. Send it once."`                                                                                                                                                  |
| 400    | `invalid_data` | `"Variant <id> does not belong to product <id>"`                                                                                                                                                                                          |
| 400    | `not_allowed`  | `"The following items are currently unavailable: <names>. Please remove them before checking out."` The names can be products, extras, a base, a pita type, or a bowl filling.                                                            |
| 404    | `not_found`    | `"Product <id> not found"`                                                                                                                                                                                                                |

Slot and pickup/delivery errors are unchanged from Plan 3.

On the `not_allowed` "unavailable" error, refetch `GET /store/menu`, mark the affected cart lines, and ask the guest to remove or change them.

---

## 5. Pay: `GET` / `POST /store/checkout/pay`

`/store/checkout/step-2` is the same handler. Who can pay is unchanged:

- a `today` order can pay while it is `created`
- a `scheduled` order can pay only after it is `accepted`

The only change: line items carry the same four fields as in 4.3 (`build`, `nutrition`, `total_grams`, `nutrition_includes_extras`).

- `GET /store/checkout/pay?order_id=...`: see `items[]`.
- `POST /store/checkout/pay` body `{ order_id }`: see `order.items[]`.

A line stored before this menu returns `null` for all four fields. Pay responses have no order-level `nutrition`.

---

## 6. Order tracking

These endpoints all return the same order shape. `GET` and `POST /store/orders` wrap it in a list, `{ orders: Order[], count, filter }`. The others return one order.

- `GET /store/orders`
- `POST /store/orders`
- `GET /store/orders/:id`
- `GET /store/orders/lookup`
- `POST /store/orders/lookup`
- `GET /store/orders/track`

Everything from Plan 3 is unchanged: status codes, not-found messages, the `active` / `all` filter, `payment_status`, `operational_status`, `vite_status_meaning`, and cookies.

What is new:

1. Each `items[]` entry has `build`, `nutrition`, `total_grams`, and `nutrition_includes_extras`, exactly as in 4.3. These are the values saved at order time. The live menu is never used, so a later menu change does not alter a past order.
2. The order has three new fields next to `items`:

```ts
type OrderNutritionFields = {
  nutrition: Nutrition | null; // sum of items[].nutrition * quantity. Null when no line has nutrition.
  nutrition_lines_included: number; // lines summed
  nutrition_lines_skipped: number; // lines with nutrition === null
};
```

For the example order in 4.3:

```json
{
  "nutrition": {
    "calories": 1073,
    "protein": 29.9,
    "carbs": 155.3,
    "sugar": 79.6,
    "fat": 39.9,
    "saturatedFat": 4.9,
    "fiber": 21.9,
    "salt": 4.69
  },
  "nutrition_lines_included": 2,
  "nutrition_lines_skipped": 1
}
```

- The counts are lines, not units: the 2 Coca-Colas are one line.
- The sums are rounded to 2 decimals.
- An order placed before this menu has `nutrition: null`, `nutrition_lines_included: 0`, and every item's `build` / `nutrition` / `total_grams` / `nutrition_includes_extras` set to `null`. Render it the old way: title, quantity, price. **Handle nulls. Never assume these fields are set.**

Suggested UI for the order and tracking pages:

- Show each composed line with its `build.selections`.
- Show the order nutrition total when `nutrition` is not null.
- When `nutrition_lines_skipped > 0`, add "excludes N items without nutrition data".
- Note that extras are not counted.

---

## 7. Not for the Vite app

- `GET /admin/menu-choices` and `POST /admin/menu-choices/availability` are admin-dashboard routes, used to switch bases, pita types, and bowl fillings on or off per location. The Vite app only sees their effect, through the `available` flags on `meal_builder`.
- The admin Today orders and Scheduled orders pages did not change.
- Dutch copy for `locale=nl` is a pending backend follow-up. When it ships, the response shape stays the same, and only text fields change. Order line titles and `build.selections` stay English.

---

## 8. Frontend checklist

- [ ] Menu: handle the 503 `menu_unavailable` state.
- [ ] Menu: render the categories in order. Use `handle`, not `name`, for logic.
- [ ] Menu: read card fields (`diet`, `allergens`, `tags`, `nutrition`, `total_grams`, `ingredients`) and label them with `diet_tag_legend` and `info`. Handle `null` on every card field.
- [ ] Builder: drive "build your own" from `meal_builder` (base, then main, then pita type or bowl filling, then extras). Map `main.composed[base].id` to a `build-your-own` item by `handle` to get `product_id` / `variant_id`.
- [ ] Builder: disable unavailable bases, mains (via the finished dish product), pita types, bowl fillings, and extras (see 1.3).
- [ ] Builder: price with 2.2 and nutrition with 2.3. Bowl fillings come from `composed.bowl.base_options`. Pita nutrition comes from `composed.pita.variants`.
- [ ] Cart: store `build` on composed lines, and treat different builds as separate lines.
- [ ] Cart: block an extra that is also a line of its own in the same cart.
- [ ] Cart: show the nutrition total with the section 3 function, including the skipped-lines note.
- [ ] Checkout: send `build` on composed lines only. Omit `pita_variant_id` / `bowl_base_id` when they don't apply. Never send prices.
- [ ] Checkout: show the backend `message` on 400/404. On "currently unavailable", refetch the menu and flag the lines.
- [ ] Step-1 result, pay, and tracking: render `build.selections` on composed lines. Handle `null` `build` / `nutrition` for single items and for orders placed before this menu.
- [ ] Tracking: show the order `nutrition` with `nutrition_lines_included` / `nutrition_lines_skipped`.
