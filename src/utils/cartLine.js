/** Stable cart line identity: same product with a different bowl base is a separate line. */
export function getCartLineKey(item) {
  if (!item) return "";
  if (item.line_key) return item.line_key;
  const variantId = item.variant_id || item.product_id || "";
  return `${variantId}::${item.base_id || "none"}`;
}

export function getCartItemBaseLabel(item) {
  if (!item) return "";
  return item.base_label || item.metadata?.base_label || item.variant_title || "";
}
