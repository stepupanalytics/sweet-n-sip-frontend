import apiClient from "./apiClient.js";

// Contract: sweet-n-sip-backend/docs/api-reference/menu.md

/**
 * @typedef {"in_stock"|"limited_stock"|"out_of_stock"} StockStatus
 */

/**
 * One orderable version of an item, such as a milkshake flavour.
 * @typedef {Object} MenuSku
 * @property {string} variant_id - Send this as variant_id when ordering
 * @property {string|null} sku
 * @property {string} title - The choice's name, e.g. "Banana"
 * @property {Record<string, string>} options - e.g. { Flavour: "Banana" }; {} for a one-SKU item
 * @property {string|null} description - What this choice is like; when null, show the item's
 * @property {number} price - Pounds, VAT included: 8.45 is £8.45. Never divide by 100.
 * @property {string} currency_code - "gbp"
 * @property {StockStatus} stock_status
 * @property {string|null} stock_label - Ready to show, e.g. "Limited stock"
 * @property {boolean} available - false when out of stock
 * @property {boolean} addons_available - true when the guest can have add-ons on this SKU
 */

/**
 * An extra a guest can have on a SKU, such as Strawberry. Listed once for the whole menu.
 * @typedef {Object} MenuAddon
 * @property {string} variant_id - Send this in addon_variant_ids at checkout
 * @property {string} title - e.g. "Strawberry"
 * @property {number} price - Pounds, for one item
 * @property {string} currency_code - "gbp"
 */

/**
 * One dish or drink, shaped for the menu cards and the cart.
 * @typedef {Object} MenuItem
 * @property {string} id - Product id (prod_...)
 * @property {string} product_id - Same as id
 * @property {string} handle
 * @property {string} name - The item's title
 * @property {string|null} subtitle - A short label, e.g. "Dubai Kunafa"
 * @property {string|null} description - A sentence or two
 * @property {string|null} image - The photo URL, or null
 * @property {string|null} portion - e.g. "Portion of 12", ready to show
 * @property {StockStatus} stock_status - For the whole item; don't work it out from the SKUs
 * @property {string|null} stock_label - For the item card
 * @property {boolean} available - false when the whole item is out of stock
 * @property {MenuSku[]} skus - Never empty. More than one means the guest picks one.
 * @property {string} variant_id - The first SKU that can be ordered (or the first SKU)
 * @property {number} price - That SKU's price
 */

/**
 * @typedef {Object} MenuCategory
 * @property {string} id
 * @property {string} handle - e.g. "the-cookie-dough-club"; used for anchors
 * @property {string} name
 * @property {string|null} description
 * @property {MenuItem[]} items
 */

const isInStock = status => status !== "out_of_stock";

function toSku(sku) {
  return {
    variant_id: sku.variant_id,
    sku: sku.sku ?? null,
    title: sku.title,
    options: sku.options ?? {},
    description: sku.description ?? null,
    price: Number(sku.price?.amount),
    currency_code: sku.price?.currency_code ?? "gbp",
    stock_status: sku.stock_status,
    stock_label: sku.stock_label ?? null,
    available: isInStock(sku.stock_status),
    addons_available: sku.addons_available === true,
  };
}

function toAddon(addon) {
  return {
    variant_id: addon.variant_id,
    title: addon.title,
    price: Number(addon.price?.amount),
    currency_code: addon.price?.currency_code ?? "gbp",
  };
}

function toItem(item, category) {
  const skus = (item.skus ?? []).map(toSku);
  const first = skus.find(sku => sku.available) ?? skus[0];
  return {
    id: item.id,
    product_id: item.id,
    handle: item.handle,
    name: item.title,
    subtitle: item.subtitle ?? null,
    description: item.description ?? null,
    image: item.thumbnail ?? null,
    portion: item.portion ?? null,
    stock_status: item.stock_status,
    stock_label: item.stock_label ?? null,
    available: isInStock(item.stock_status),
    category: category.name,
    skus,
    variant_id: first?.variant_id,
    price: first?.price,
    // The API has no nutrition or diet data; the cards and cart read these fields
    nutrition: null,
    nutrition_per_100: null,
    total_grams: null,
    diet: null,
    faith: null,
    allergens: null,
    tags: null,
  };
}

/**
 * Turns a GET /store/menu response into what the menu page renders. The API's order is the
 * display order, so nothing is re-sorted. Items without a SKU are left out.
 * Add-ons come back A–Z by title, already filtered to the ones staff have switched on.
 * @returns {{ categories: MenuCategory[], addons: MenuAddon[], info: null, diet_tag_legend: null, meal_builder: null }}
 */
export function normalizeMenu(data) {
  const categories = (data?.categories ?? [])
    .map(category => ({
      id: category.id,
      handle: category.handle,
      name: category.name,
      description: category.description ?? null,
      items: (category.items ?? [])
        .map(item => toItem(item, category))
        .filter(item => item.skus.length > 0),
    }))
    .filter(category => category.items.length > 0);

  const addons = (data?.addons ?? [])
    .map(toAddon)
    .filter(addon => addon.variant_id && Number.isFinite(addon.price));

  return { categories, addons, info: null, diet_tag_legend: null, meal_builder: null };
}

/**
 * The whole menu: categories, items, SKUs, prices, today's stock status and add-ons.
 * Endpoint: GET /store/menu (no query parameters; the publishable key picks the shop)
 * @returns {Promise<ReturnType<typeof normalizeMenu>>}
 */
export async function getStoreMenu() {
  return normalizeMenu(await apiClient.get("/store/menu"));
}

export default { getStoreMenu, normalizeMenu };
