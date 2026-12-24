import { normalizeBuild } from "./mealBuilder";

/** Checkout takes 20 of one SKU at most, across all its lines (with and without add-ons). */
export const MAX_PER_SKU = 20;

/** A line's add-on variant ids, sorted, so the same add-ons in any order match. */
export function normalizeAddonIds(ids) {
  return [...new Set((ids || []).filter(Boolean))].sort();
}

/**
 * Stable cart line identity. A line is one SKU with one set of add-ons: the same SKU with
 * different add-ons is a separate line, and the same add-ons in any order merge.
 * The same dish with a different build is a separate line, and identical builds merge.
 */
export function getCartLineKey(item) {
  if (!item) return "";
  if (item.line_key) return item.line_key;
  const variantId = item.variant_id || item.product_id || "";
  const build = normalizeBuild(item.build);
  if (!build) {
    const addonIds = normalizeAddonIds(item.addon_variant_ids);
    return addonIds.length ? `${variantId}::addons::${addonIds.join(",")}` : `${variantId}::single`;
  }
  return [
    variantId,
    build.base_id,
    build.pita_variant_id || "-",
    build.bowl_base_id || "-",
    build.main_id,
    build.addon_ids.join(","),
    build.sauce_ids.join(","),
  ].join("::");
}

/** True when a cart/order line has add-ons or sauces, whose nutrition is never counted. */
export function hasBuildExtras(item) {
  return Boolean(item?.build?.addon_ids?.length || item?.build?.sauce_ids?.length);
}

/** How many of one SKU the cart holds, across all its lines. */
export function getVariantQuantity(items, variantId, exceptLineKey = null) {
  return (items || []).reduce(
    (sum, item) =>
      item.variant_id === variantId && getCartLineKey(item) !== exceptLineKey
        ? sum + (Number(item.quantity) || 0)
        : sum,
    0
  );
}

/** The SKU's price plus its add-ons' prices: what one of this line costs. */
export function getLineUnitPrice(basePrice, addons) {
  const extras = (addons || []).reduce((sum, addon) => sum + (Number(addon.price) || 0), 0);
  return (Number(basePrice) || 0) + extras;
}

/**
 * Display parts for a line: "+ Strawberry" per add-on for a menu item; for a composed line,
 * pita type or bowl filling, then "+ Extra" per add-on/sauce.
 * Reads the cart line's `addons`, backend `build.selections` (orders) or the line's `selections`.
 * Lines with nothing on them return [].
 */
export function getSelectionsParts(item) {
  if (Array.isArray(item?.addons) && item.addons.length) {
    return item.addons.map(addon => `+ ${addon.title}`);
  }
  const selections = item?.build?.selections || item?.selections;
  if (!selections) return [];
  return [
    selections.pita_variant,
    selections.bowl_base,
    ...(selections.addons || []).map(name => `+ ${name}`),
    ...(selections.sauces || []).map(name => `+ ${name}`),
  ].filter(Boolean);
}

/**
 * Groups Medusa cart lines (GET /store/carts/:id) for display. Checkout makes each add-on a line
 * of its own: its `metadata.addon_of` is the `metadata.line_key` of its item. Each item comes back
 * with its add-on titles and a total that includes them. An add-on whose item isn't there is kept
 * as an item of its own, so the lines still add up.
 * @returns {Array<{ id?: string, title: string, variant_title: string|null, quantity: number, total: number, addons: Array<{ title: string, quantity: number }> }>}
 */
export function groupCartLinesWithAddons(lines) {
  const rows = (lines || []).filter(Boolean);
  const lineTotal = line =>
    line.total !== undefined && line.total !== null
      ? Number(line.total) || 0
      : (Number(line.unit_price) || 0) * (Number(line.quantity) || 1);
  const keyOf = line => line?.metadata?.line_key || null;
  const addonOf = line => line?.metadata?.addon_of || null;
  const itemKeys = new Set(rows.map(keyOf).filter(Boolean));

  return rows
    .filter(line => !(addonOf(line) && itemKeys.has(addonOf(line))))
    .map(line => {
      const addons = keyOf(line) ? rows.filter(row => addonOf(row) === keyOf(line)) : [];
      const variantTitle = line.variant_title && line.variant_title !== line.title ? line.variant_title : null;
      return {
        id: line.id,
        title: line.title || line.product_title || "Item",
        variant_title: variantTitle,
        quantity: Number(line.quantity) || 1,
        total: lineTotal(line) + addons.reduce((sum, addon) => sum + lineTotal(addon), 0),
        addons: addons
          .map(addon => ({
            title: addon.title || addon.product_title || "",
            quantity: Number(addon.quantity) || 1,
          }))
          .sort((a, b) => a.title.localeCompare(b.title, "en-GB")),
      };
    });
}
