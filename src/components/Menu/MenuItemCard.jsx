import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuShoppingCart, LuCheck, LuCircleAlert, LuFlame } from "react-icons/lu";
import DishNutritionModal from "./DishNutritionModal";
import { formatExtraConflict } from "../../utils/mealBuilder";

function formatPrice(price) {
  if (price === undefined || price === null || price === "") return "";
  const num = Number(price);
  if (!isNaN(num) && typeof price !== "boolean") {
    return `€ ${num.toFixed(2)}`;
  }
  return String(price).startsWith("€") ? String(price) : `€ ${price}`;
}

/**
 * A single menu item (mezze, soup, dessert, drink, add-on or sauce).
 * @param {{
 *   item: object,
 *   dietTagLegend?: object | null,
 *   onAddToCart?: (item: object) => { ok: boolean, conflict?: object },
 * }} props
 */
export default function MenuItemCard({ item, dietTagLegend = null, onAddToCart }) {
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

  // Close the modal once added; keep it open on a conflict so its message stays in view
  function handleAddFromModal() {
    if (handleAdd()) setIsModalOpen(false);
  }

  function displayPrice() {
    return formatPrice(item.price);
  }

  if (!isAvailable) {
    return (
      <>
        <article
          data-product-id={item.id}
          data-variant-id={item.variant_id}
          data-available="false"
          aria-disabled="true"
          className="group relative flex flex-col overflow-hidden rounded-xl border border-(--color-highlight)/15 bg-(--color-background)/75 shadow-[0_4px_16px_rgba(87,16,32,0.06)] backdrop-blur-xs opacity-90 transition-all duration-300 select-none"
        >
          {/* Header Section */}
          <div className="flex items-center gap-2 justify-between border-b border-(--color-highlight)/10 px-3 py-2 sm:px-4 sm:py-2.5">
            <h4 className="m-0 flex-1 text-sm font-bold tracking-tight text-(--color-text-main)/80 sm:text-base">
              {item.name}
            </h4>

            <div className="shrink-0 rounded-lg border border-(--color-highlight)/10 bg-(--color-highlight)/5 px-2.5 py-1 sm:px-3 sm:py-1.5">
              <p className="m-0 whitespace-nowrap text-sm font-semibold text-(--color-text-main)/60 sm:text-base">
                {displayPrice()}
              </p>
            </div>
          </div>

          {/* Description Section */}
          {item.description ? (
            <div className="flex-1 px-3 py-2 sm:px-4 sm:py-2.5">
              <p className="m-0 text-xs leading-relaxed text-(--color-text-main)/75 line-clamp-2 sm:text-[0.85rem]">
                {item.description}
              </p>
            </div>
          ) : (
            <div className="flex-1 min-h-6" />
          )}

          {/* Bottom Row: Nutrition & Unavailable Notice side-by-side */}
          <div className="mt-auto px-3 pb-2.5 pt-1 sm:px-4 sm:pb-3">
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Nutrition Button */}
              <button
                id={`view-nutrition-${item.id}`}
                type="button"
                onClick={() => setIsModalOpen(true)}
                aria-label={t("dish.view_nutrition", {
                  defaultValue: "View nutrition for {{name}}",
                  name: item.name,
                })}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-(--color-highlight)/25 bg-(--color-background)/80 px-2 py-1.5 text-xs font-semibold text-(--color-text-main)/90 shadow-xs transition hover:bg-(--color-highlight)/10 hover:border-(--color-highlight)/45 hover:text-(--color-highlight)"
              >
                <LuFlame className="h-3.5 w-3.5 text-(--color-highlight) shrink-0" />
                <span className="truncate">
                  {t("dish.nutrition", { defaultValue: "Nutrition" })}
                </span>
              </button>

              {/* Unavailable Notice */}
              <div
                title={t("dish.currentlyUnavailable", {
                  defaultValue: "Currently unavailable at this location",
                })}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-(--color-highlight)/15 bg-(--color-highlight)/6 px-2 py-1.5 text-xs font-medium text-(--color-highlight)"
              >
                <LuCircleAlert className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {t("dish.unavailable", {
                    defaultValue: "Unavailable",
                  })}
                </span>
              </div>
            </div>
          </div>
        </article>

        <DishNutritionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          item={item}
          dietTagLegend={dietTagLegend}
        />
      </>
    );
  }

  return (
    <>
      <article
        data-product-id={item.id}
        data-variant-id={item.variant_id}
        data-available="true"
        className="group relative flex flex-col overflow-hidden rounded-xl border border-(--color-highlight)/15 bg-linear-to-br from-(--color-background)/90 to-(--color-background)/70 shadow-[0_8px_24px_rgba(87,16,32,0.12)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_16px_36px_rgba(87,16,32,0.2)] hover:border-(--color-highlight)/30 hover:scale-105"
      >
        {/* Header Section */}
        <div className="flex items-center gap-2 justify-between border-b border-(--color-highlight)/10 px-3 py-2 sm:px-4 sm:py-2.5">
          <h4 className="m-0 flex-1 text-sm font-bold tracking-tight text-(--color-text-main) sm:text-base">
            {item.name}
          </h4>
          <div className="shrink-0 rounded-lg bg-(--color-highlight)/12 px-2.5 py-1 sm:px-3 sm:py-1.5">
            <p className="m-0 whitespace-nowrap text-sm font-bold text-(--color-highlight) sm:text-base">
              {displayPrice()}
            </p>
          </div>
        </div>

        {/* Description Section */}
        {item.description ? (
          <div className="flex-1 px-3 py-2 sm:px-4 sm:py-2.5">
            <p className="m-0 text-xs leading-relaxed text-(--color-text-main)/85 line-clamp-2 sm:text-[0.85rem]">
              {item.description}
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-6" />
        )}

        {/* Buttons Row: Nutrition & Add to Cart side-by-side */}
        <div className="mt-auto px-3 pb-2.5 pt-1 sm:px-4 sm:pb-3">
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Nutrition Button */}
            <button
              id={`view-nutrition-${item.id}`}
              type="button"
              onClick={() => setIsModalOpen(true)}
              aria-label={t("dish.view_nutrition", {
                defaultValue: "View nutrition for {{name}}",
                name: item.name,
              })}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-(--color-highlight)/25 bg-(--color-background)/80 px-2 py-1.5 text-xs font-semibold text-(--color-text-main) shadow-xs transition hover:bg-(--color-highlight)/10 hover:border-(--color-highlight)/45 hover:text-(--color-highlight)"
            >
              <LuFlame className="h-3.5 w-3.5 text-(--color-highlight) shrink-0" />
              <span className="truncate">{t("dish.nutrition", { defaultValue: "Nutrition" })}</span>
            </button>

            {/* Add to Cart Button */}
            {onAddToCart && (
              <button
                id={`add-to-cart-${item.id}`}
                type="button"
                disabled={added}
                onClick={handleAdd}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold shadow-[0_4px_12px_rgba(87,16,32,0.22)] transition-all duration-200 disabled:cursor-default ${
                  added
                    ? "bg-green-600 text-white shadow-[0_4px_12px_rgba(22,163,74,0.25)]"
                    : "bg-(--color-highlight) text-(--color-background) hover:opacity-90 hover:shadow-[0_6px_16px_rgba(87,16,32,0.32)]"
                }`}
              >
                {added ? (
                  <>
                    <LuCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>{t("cart.added", { defaultValue: "Added!" })}</span>
                  </>
                ) : (
                  <>
                    <LuShoppingCart className="h-3.5 w-3.5 shrink-0" />
                    <span>{t("cart.add_to_cart", { defaultValue: "Add to cart" })}</span>
                  </>
                )}
              </button>
            )}
          </div>

          {addMessage && !isModalOpen && (
            <p
              role="alert"
              className="m-0 mt-2 flex items-start gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-300"
            >
              <LuCircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{addMessage}</span>
            </p>
          )}
        </div>
      </article>

      {/* Dish Nutrition Modal */}
      <DishNutritionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        item={item}
        dietTagLegend={dietTagLegend}
        onAdd={onAddToCart ? handleAddFromModal : undefined}
        added={added}
        addMessage={addMessage}
      />
    </>
  );
}
