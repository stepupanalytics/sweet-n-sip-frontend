/**
 * The single place a menu item's photo comes from: `image` (fallback menu and
 * future API field) or Medusa's `thumbnail`. Returns null when there is no photo,
 * and the menu then shows the designed placeholder (MenuItemImage).
 */
export function getItemImage(item) {
  if (!item) return null;
  return item.image || item.thumbnail || null;
}

/** Two-letter mark for the placeholder tile: "The Original Dream" -> "OD". */
export function getItemInitials(name = "") {
  const words = name
    .replace(/\(.*?\)/g, "")
    .split(/[\s&-]+/)
    .filter(word => word && !/^(the|and|of|with)$/i.test(word));
  return (words[0]?.[0] || "S").toUpperCase() + (words[1]?.[0] || "").toUpperCase();
}
