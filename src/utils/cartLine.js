import { normalizeBuild } from "./mealBuilder";

/**
 * Stable cart line identity: the same dish with a different build is a separate line,
 * and identical builds (extras compared sorted) merge.
 */
export function getCartLineKey(item) {
  if (!item) return "";
  if (item.line_key) return item.line_key;
  const variantId = item.variant_id || item.product_id || "";
  const build = normalizeBuild(item.build);
  if (!build) return `${variantId}::single`;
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

/**
 * Display parts for a composed line: pita type or bowl filling, then "+ Extra" per add-on/sauce.
 * Reads backend `build.selections` (orders) or the cart line's `selections`.
 * Single items and lines stored before the builder return [].
 */
export function getSelectionsParts(item) {
  const selections = item?.build?.selections || item?.selections;
  if (!selections) return [];
  return [
    selections.pita_variant,
    selections.bowl_base,
    ...(selections.addons || []).map(name => `+ ${name}`),
    ...(selections.sauces || []).map(name => `+ ${name}`),
  ].filter(Boolean);
}
