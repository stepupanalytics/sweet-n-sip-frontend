import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LuX, LuUtensils, LuShoppingCart, LuCheck, LuInfo, LuCircleAlert } from "react-icons/lu";
import NutritionSummary from "../Nutrition/NutritionSummary";
import DietTagChips from "./DietTagChips";

function formatPrice(price) {
  if (price === undefined || price === null || price === "") return "";
  const num = Number(price);
  if (!isNaN(num) && typeof price !== "boolean") {
    return `€ ${num.toFixed(2)}`;
  }
  return String(price).startsWith("€") ? String(price) : `€ ${price}`;
}

/**
 * Nutrition, diet and allergen details for a single menu item.
 * Shows per-portion nutrition; when only `nutrition_per_100` exists it is shown labelled per 100 g
 * (never converted to a portion).
 */
export default function DishNutritionModal({
  isOpen,
  onClose,
  item,
  dietTagLegend = null,
  onAdd,
  added = false,
  addMessage = "",
}) {
  const { t } = useTranslation();

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || !item) return null;

  const isPer100 = !item.nutrition && Boolean(item.nutrition_per_100);
  const nutrition = item.nutrition || item.nutrition_per_100 || null;
  const nutritionBadge = isPer100
    ? t("dish.per_100", { defaultValue: "per 100 g" })
    : item.total_grams
      ? `~${item.total_grams}g`
      : undefined;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-nutrition-modal-title"
      aria-describedby={item.description ? "dish-nutrition-modal-desc" : undefined}
      className="fixed inset-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-(--color-text-main)/65 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Modal Card - Mobile Bottom-Sheet friendly & Desktop centered modal */}
      <div className="relative z-10 flex max-h-[92vh] sm:max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border-t sm:border border-(--color-highlight)/25 bg-(--color-background) shadow-[0_24px_50px_rgba(87,16,32,0.28)] backdrop-blur-md animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
        {/* Mobile drag handle indicator */}
        <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-(--color-text-main)/20 sm:hidden" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close", { defaultValue: "Close" })}
          className="absolute right-3 top-3 sm:right-4 sm:top-4 z-20 flex h-8 w-8 sm:h-8 sm:w-8 cursor-pointer items-center justify-center rounded-full bg-(--color-component-background)/80 text-(--color-text-main)/70 transition hover:bg-(--color-highlight)/15 hover:text-(--color-highlight) active:scale-95"
        >
          <LuX className="h-4 w-4 sm:h-5 sm:w-5" />
        </button>

        {/* Scrollable Content Container */}
        <div className="overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-3.5 sm:space-y-5">
          {/* Header Section */}
          <div className="flex items-start gap-2.5 sm:gap-3.5 pr-8 sm:pr-10">
            <div className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-(--color-highlight)/15 text-(--color-highlight)">
              <LuUtensils className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {item.category && (
                  <span className="inline-flex items-center rounded-md bg-(--color-highlight)/10 px-1.5 py-0.5 text-[0.7rem] sm:text-xs font-semibold text-(--color-highlight)">
                    {item.category}
                  </span>
                )}
                {item.price != null && (
                  <span className="text-xs sm:text-sm font-bold text-(--color-highlight)">
                    {formatPrice(item.price)}
                  </span>
                )}
              </div>
              <h3
                id="dish-nutrition-modal-title"
                className="mt-0.5 sm:mt-1 text-base sm:text-xl font-bold tracking-tight text-(--color-text-main) leading-snug wrap-break-word"
              >
                {item.name}
              </h3>
            </div>
          </div>

          {/* Description */}
          {item.description && (
            <p
              id="dish-nutrition-modal-desc"
              className="text-xs sm:text-sm leading-relaxed text-(--color-text-main)/80 border-l-2 border-(--color-highlight)/30 pl-2.5 sm:pl-3"
            >
              {item.description}
            </p>
          )}

          {/* Nutrition Highlights Grid */}
          {nutrition ? (
            <NutritionSummary
              nutrition={nutrition}
              title={t("dish.nutrition_facts", { defaultValue: "Nutrition & Values" })}
              badge={nutritionBadge}
              className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/30 p-3 sm:p-4"
            />
          ) : (
            <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/20 p-3 sm:p-4 text-center text-xs text-(--color-text-main)/70">
              <LuInfo className="mx-auto mb-1 h-4 w-4 text-(--color-highlight)/70" />
              <p>
                {t("dish.nutrition_unavailable", {
                  defaultValue: "Nutrition details are not available for this dish.",
                })}
              </p>
            </div>
          )}

          <DietTagChips source={item} legend={dietTagLegend} />

          {addMessage && (
            <p
              role="alert"
              className="m-0 flex items-start gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5 text-xs font-medium text-amber-800 dark:text-amber-300"
            >
              <LuCircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{addMessage}</span>
            </p>
          )}
        </div>

        {/* Modal Action Buttons Footer */}
        <div className="border-t border-(--color-highlight)/15 bg-(--color-component-background)/40 p-3 sm:px-6 sm:py-3.5 flex gap-2 sm:gap-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 cursor-pointer rounded-xl sm:rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/60 active:scale-98"
          >
            {t("common.close", { defaultValue: "Close" })}
          </button>

          {onAdd && (
            <button
              type="button"
              disabled={added}
              onClick={onAdd}
              className={`flex-1 cursor-pointer rounded-xl sm:rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 text-xs sm:text-sm font-bold shadow-[0_6px_16px_rgba(87,16,32,0.22)] transition flex items-center justify-center gap-1.5 active:scale-98 ${
                added
                  ? "bg-green-600 text-white shadow-[0_4px_12px_rgba(22,163,74,0.25)]"
                  : "bg-(--color-highlight) text-(--color-background) hover:opacity-90"
              }`}
            >
              {added ? (
                <>
                  <LuCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>{t("cart.added", { defaultValue: "Added!" })}</span>
                </>
              ) : (
                <>
                  <LuShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span>{t("cart.add_to_cart", { defaultValue: "Add to Cart" })}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
