import { getSelectionsParts } from "../../utils/cartLine";

/**
 * Build choices shown under a cart/order line title, e.g. "Wholewheat · + Feta · + Tarator".
 * Renders nothing for single items and for lines stored before the builder.
 */
export default function LineSelections({
  item,
  className = "m-0 mt-0.5 block text-xs font-medium text-(--color-text-main)/55",
}) {
  const parts = getSelectionsParts(item);
  if (!parts.length) return null;

  // Non-breaking spaces keep "+" with its name and "·" with the choice before it,
  // so long lists wrap only between choices
  const text = parts.map(part => part.replace(/^\+ /, "+ ")).join(" · ");

  return <span className={className}>{text}</span>;
}
