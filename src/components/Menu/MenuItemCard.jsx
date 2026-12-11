import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuCheck, LuCircleAlert, LuPlus } from "react-icons/lu";
import DishNutritionModal from "./DishNutritionModal";
import { formatExtraConflict } from "../../utils/mealBuilder";
import { formatPrice } from "../../utils/currency";
import MenuItemImage from "./MenuItemImage";

/**
 * One menu item as a row: photo, name, short description, price and an add button.
 * Tapping the photo or name opens the details sheet (ingredients, allergens, nutrition).
 * @param {{
 *   item: object,
 *   dietTagLegend?: object | null,
 *   onAddToCart?: (item: object) => { ok: boolean, conflict?: object },
 *   orderingDisabled?: boolean, // online ordering not live (fallback menu): show a disabled add button
 * }} props
 */
export default function MenuItemCard({ item, dietTagLegend = null, onAddToCart, orderingDisabled = false }) {
  const { t } = useTranslation();
  const isAvailable = item.available !== false;
  const [added, setAdded] = useState(false);
  const [addMessage, setAddMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const timers = useRef([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  /** @returns {boolean} true when the item went into the cart */
  function handleAdd() {
    if (!onAddToCart || added) return false;
    const result = onAddToCart(item);
    if (result?.ok === false) {
      setAddMessage(formatExtraConflict(t, result.conflict));
      timers.current.push(setTimeout(() => setAddMessage(""), 5000));
      return false;
    }
    setAddMessage("");
    setAdded(true);
    timers.current.push(setTimeout(() => setAdded(false), 1200));
    return true;
  }

  // Close the sheet once added; keep it open on a conflict so its message stays in view
  function handleAddFromModal() {
    if (handleAdd()) setIsModalOpen(false);
  }

  return (
    <>
      <article
        data-product-id={item.id}
        data-variant-id={item.variant_id}
        data-available={isAvailable ? "true" : "false"}
        aria-disabled={!isAvailable || undefined}
        className={`flex items-start gap-3 border-t border-dashed border-cabin/20 py-3 first:border-t-0 ${
          isAvailable ? "" : "opacity-55"
        }`}
      >
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="relative shrink-0 cursor-pointer"
          // The name button beside it opens the same details, so the photo is a mouse target only
          tabIndex={-1}
          aria-hidden="true"
        >
          <MenuItemImage item={item} className="h-16 w-16" />
          {!isAvailable && (
            <span className="absolute inset-x-0 bottom-0 rounded-b-xl bg-night/85 py-0.5 text-center text-[10px] font-bold text-white">
              {t("dish.sold_out", { defaultValue: "Sold out" })}
            </span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <button type="button" onClick={() => setIsModalOpen(true)} className="block w-full cursor-pointer text-left">
            <span className="flex items-baseline gap-2">
              <span className="text-base font-extrabold leading-snug text-night">{item.name}</span>
              <span aria-hidden="true" className="leader" />
              <span className="shrink-0 text-base font-black tabular-nums text-cabin">{formatPrice(item.price)}</span>
            </span>
            {item.description && (
              <span className="mt-0.5 line-clamp-2 block text-sm leading-snug text-muted">{item.description}</span>
            )}
          </button>

          {addMessage && !isModalOpen && (
            <p role="alert" className="m-0 mt-2 flex items-start gap-1.5 text-xs font-medium text-cabin-dark">
              <LuCircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{addMessage}</span>
            </p>
          )}
        </div>

        {isAvailable && onAddToCart && (
          <button
            id={`add-to-cart-${item.id}`}
            type="button"
            disabled={added}
            onClick={handleAdd}
            aria-label={t("cart.add_named", { defaultValue: "Add {{name}} to bag", name: item.name })}
            className={`mt-0.5 grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-night shadow-[0_2px_0_var(--color-sns-pill-dark)] transition-colors disabled:cursor-default ${
              added ? "bg-yolk" : "bg-pill"
            }`}
          >
            {added ? <LuCheck className="h-5 w-5" aria-hidden="true" /> : <LuPlus className="h-5 w-5" aria-hidden="true" />}
          </button>
        )}
        {isAvailable && orderingDisabled && (
          <button
            type="button"
            disabled
            aria-label={t("menu.ordering_soon_named", {
              defaultValue: "{{name}}: online ordering opens soon",
              name: item.name,
            })}
            title={t("menu.ordering_soon", { defaultValue: "Online ordering opens soon" })}
            className="mt-0.5 grid h-10 w-10 shrink-0 cursor-not-allowed place-items-center rounded-full border-2 border-dashed border-muted/40 text-muted/60"
          >
            <LuPlus className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </article>

      <DishNutritionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={item}
        dietTagLegend={dietTagLegend}
        onAdd={isAvailable && onAddToCart ? handleAddFromModal : undefined}
        added={added}
        addMessage={addMessage}
      />
    </>
  );
}
