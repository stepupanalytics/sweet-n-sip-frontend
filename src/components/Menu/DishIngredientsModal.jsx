import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuX,
  LuUtensils,
  LuFlame,
  LuSparkles,
  LuShoppingCart,
  LuCheck,
  LuScale,
  LuSalad,
  LuInfo,
} from "react-icons/lu";
import { ingredients as ingredientsDict } from "../../utils/mima-menu";

function formatPrice(price) {
  if (price === undefined || price === null || price === "") return "";
  const num = Number(price);
  if (!isNaN(num) && typeof price !== "boolean") {
    return `€ ${num.toFixed(2)}`;
  }
  return String(price).startsWith("€") ? String(price) : `€ ${price}`;
}

export default function DishIngredientsModal({ isOpen, onClose, item, onAddToCart }) {
  const { t } = useTranslation();
  const modalRef = useRef(null);
  const [selectedBaseId, setSelectedBaseId] = useState(null);
  const [added, setAdded] = useState(false);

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

  const isBowl = Boolean(item?.baseOptions && item.baseOptions.length > 0);
  const activeBaseId =
    selectedBaseId && item?.baseOptions?.some(b => b.id === selectedBaseId)
      ? selectedBaseId
      : item?.baseOptions?.[0]?.id || "hummus";

  const currentBaseOption = isBowl
    ? item?.baseOptions?.find(b => b.id === activeBaseId) || item?.baseOptions?.[0] || null
    : null;

  // Active nutrition & grams (dynamically adjusted for bowl base choice if bowl)
  const activeNutrition = currentBaseOption?.nutrition || item.nutrition || null;
  const activeTotalGrams = currentBaseOption?.totalGrams || item.totalGrams || null;

  const rawIngredientsList = isBowl
    ? item.toppings || item.ingredients || []
    : item.ingredients || [];

  function handleAddDish() {
    if (!onAddToCart || added) return;
    onAddToCart(item);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
    }, 1200);
  }

  function resolveIngredient(ref) {
    if (typeof ref === "string") {
      return { name: ref, grams: null, quantity: null };
    }
    const dictEntry = ref.ingredientId ? ingredientsDict[ref.ingredientId] : null;
    return {
      id: ref.ingredientId || ref.id,
      name: dictEntry?.name || ref.name || ref.ingredientId || "Ingredient",
      grams: ref.grams,
      quantity: ref.quantity,
      nutritionPer100: dictEntry?.nutritionPer100,
    };
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
      aria-describedby="dish-modal-desc"
      className="fixed inset-0 z-100 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-(--color-text-main)/65 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
      />

      {/* Modal Card - Mobile Bottom-Sheet friendly & Desktop centered modal */}
      <div
        ref={modalRef}
        className="relative z-10 flex max-h-[92vh] sm:max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border-t sm:border border-(--color-highlight)/25 bg-(--color-background) shadow-[0_24px_50px_rgba(87,16,32,0.28)] backdrop-blur-md animate-in slide-in-from-bottom-4 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
      >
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
              {isBowl ? (
                <LuSalad className="h-5 w-5 sm:h-6 sm:w-6" />
              ) : (
                <LuUtensils className="h-5 w-5 sm:h-6 sm:w-6" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {item.category && (
                  <span className="inline-flex items-center rounded-md bg-(--color-highlight)/10 px-1.5 py-0.5 text-[0.7rem] sm:text-xs font-semibold text-(--color-highlight)">
                    {item.category}
                  </span>
                )}
                {item.price && (
                  <span className="text-xs sm:text-sm font-bold text-(--color-highlight)">
                    {formatPrice(item.price)}
                  </span>
                )}
              </div>
              <h3
                id="dish-modal-title"
                className="mt-0.5 sm:mt-1 text-base sm:text-xl font-bold tracking-tight text-(--color-text-main) leading-snug break-words"
              >
                {item.name}
              </h3>
            </div>
          </div>

          {/* Description */}
          {item.description && (
            <p
              id="dish-modal-desc"
              className="text-xs sm:text-sm leading-relaxed text-(--color-text-main)/80 border-l-2 border-(--color-highlight)/30 pl-2.5 sm:pl-3"
            >
              {item.description}
            </p>
          )}

          {/* Bowl Base Selector (Only for Bowls) */}
          {isBowl && item.baseOptions && (
            <div className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/40 p-3 sm:p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[0.7rem] sm:text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
                  {t("dish.select_base", { defaultValue: "Choose Bowl Base" })}
                </span>
                <span className="text-[0.7rem] sm:text-xs font-medium text-(--color-text-main)/65 truncate max-w-[140px]">
                  {currentBaseOption?.label}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
                {item.baseOptions.map(base => {
                  const isSelected = activeBaseId === base.id;
                  return (
                    <button
                      key={base.id}
                      type="button"
                      onClick={() => setSelectedBaseId(base.id)}
                      className={`cursor-pointer rounded-lg sm:rounded-xl px-2 py-1.5 sm:px-2.5 sm:py-2 text-[0.7rem] sm:text-xs font-semibold transition-all duration-200 text-center leading-tight active:scale-98 ${
                        isSelected
                          ? "bg-(--color-highlight) text-(--color-background) shadow-[0_4px_12px_rgba(87,16,32,0.22)]"
                          : "border border-(--color-highlight)/15 bg-(--color-background)/70 text-(--color-text-main)/80 hover:border-(--color-highlight)/35 hover:bg-(--color-background)"
                      }`}
                    >
                      {base.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Nutrition Highlights Grid */}
          {activeNutrition && (
            <div className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/30 p-3 sm:p-4">
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <div className="flex items-center gap-1 sm:gap-1.5 text-[0.7rem] sm:text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
                  <LuFlame className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  <span>{t("dish.nutrition_facts", { defaultValue: "Nutrition & Values" })}</span>
                </div>
                {activeTotalGrams && (
                  <div className="flex items-center gap-1 text-[0.7rem] sm:text-xs font-semibold text-(--color-text-main)/75">
                    <LuScale className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-(--color-highlight)" />
                    <span>~{activeTotalGrams}g</span>
                  </div>
                )}
              </div>

              {/* Primary Macros Row */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 text-center">
                <div className="rounded-lg sm:rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/60 p-1.5 sm:p-2">
                  <span className="block text-[0.6rem] sm:text-[0.65rem] font-medium text-(--color-text-main)/60 uppercase">
                    Calories
                  </span>
                  <span className="mt-0.5 block text-xs sm:text-sm font-bold text-(--color-highlight)">
                    {activeNutrition.calories}{" "}
                    <span className="text-[0.55rem] sm:text-[0.65rem] font-normal">kcal</span>
                  </span>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/60 p-1.5 sm:p-2">
                  <span className="block text-[0.6rem] sm:text-[0.65rem] font-medium text-(--color-text-main)/60 uppercase">
                    Protein
                  </span>
                  <span className="mt-0.5 block text-xs sm:text-sm font-bold text-(--color-text-main)">
                    {activeNutrition.protein}g
                  </span>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/60 p-1.5 sm:p-2">
                  <span className="block text-[0.6rem] sm:text-[0.65rem] font-medium text-(--color-text-main)/60 uppercase">
                    Carbs
                  </span>
                  <span className="mt-0.5 block text-xs sm:text-sm font-bold text-(--color-text-main)">
                    {activeNutrition.carbs}g
                  </span>
                </div>
                <div className="rounded-lg sm:rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/60 p-1.5 sm:p-2">
                  <span className="block text-[0.6rem] sm:text-[0.65rem] font-medium text-(--color-text-main)/60 uppercase">
                    Fat
                  </span>
                  <span className="mt-0.5 block text-xs sm:text-sm font-bold text-(--color-text-main)">
                    {activeNutrition.fat}g
                  </span>
                </div>
              </div>

              {/* Secondary Nutrients (2 cols on mobile, 4 on desktop for clean wrapping) */}
              <div className="mt-1.5 sm:mt-2 grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 text-center text-xs">
                <div className="rounded-md sm:rounded-lg bg-(--color-background)/40 px-1.5 py-1 text-[0.68rem] sm:text-[0.7rem] text-(--color-text-main)/75 flex items-center justify-between sm:justify-center sm:gap-1">
                  <span>Sugar:</span>
                  <strong className="font-semibold text-(--color-text-main)">
                    {activeNutrition.sugar}g
                  </strong>
                </div>
                <div className="rounded-md sm:rounded-lg bg-(--color-background)/40 px-1.5 py-1 text-[0.68rem] sm:text-[0.7rem] text-(--color-text-main)/75 flex items-center justify-between sm:justify-center sm:gap-1">
                  <span>Sat. Fat:</span>
                  <strong className="font-semibold text-(--color-text-main)">
                    {activeNutrition.saturatedFat}g
                  </strong>
                </div>
                <div className="rounded-md sm:rounded-lg bg-(--color-background)/40 px-1.5 py-1 text-[0.68rem] sm:text-[0.7rem] text-(--color-text-main)/75 flex items-center justify-between sm:justify-center sm:gap-1">
                  <span>Fiber:</span>
                  <strong className="font-semibold text-(--color-text-main)">
                    {activeNutrition.fiber}g
                  </strong>
                </div>
                <div className="rounded-md sm:rounded-lg bg-(--color-background)/40 px-1.5 py-1 text-[0.68rem] sm:text-[0.7rem] text-(--color-text-main)/75 flex items-center justify-between sm:justify-center sm:gap-1">
                  <span>Salt:</span>
                  <strong className="font-semibold text-(--color-text-main)">
                    {activeNutrition.salt}g
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* Ingredients Breakdown */}
          <div>
            <div className="flex items-center gap-1.5 mb-2 text-[0.7rem] sm:text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
              <LuSparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>
                {isBowl
                  ? t("dish.toppings_and_ingredients", { defaultValue: "Toppings & Ingredients" })
                  : t("dish.ingredients_breakdown", {
                      defaultValue: "Dish Ingredients & Portions",
                    })}
              </span>
            </div>

            {rawIngredientsList.length > 0 ? (
              <div className="space-y-1 sm:space-y-1.5">
                {rawIngredientsList.map((ref, idx) => {
                  const ing = resolveIngredient(ref);
                  return (
                    <div
                      key={ing.id || idx}
                      className="flex items-center justify-between rounded-lg sm:rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm text-(--color-text-main)"
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 pr-2">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-(--color-highlight)" />
                        <span className="font-medium truncate">{ing.name}</span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 text-[0.7rem] sm:text-xs text-(--color-text-main)/70">
                        {ing.quantity && (
                          <span className="rounded-md bg-(--color-highlight)/8 px-1.5 py-0.5 font-medium text-(--color-highlight) whitespace-nowrap">
                            {ing.quantity}
                          </span>
                        )}
                        {ing.grams && (
                          <span className="font-semibold whitespace-nowrap">{ing.grams}g</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/20 p-3 sm:p-4 text-center text-xs text-(--color-text-main)/70">
                <LuInfo className="mx-auto mb-1 h-4 w-4 text-(--color-highlight)/70" />
                <p>Freshly prepared daily with handcrafted ingredients.</p>
              </div>
            )}

            {/* Base Option Ingredients for Bowl */}
            {isBowl && currentBaseOption?.components?.length > 0 && (
              <div className="mt-2.5 sm:mt-3">
                <span className="block text-[0.65rem] sm:text-[0.7rem] font-bold uppercase tracking-wider text-(--color-text-main)/60 mb-1">
                  Base ({currentBaseOption.label}) Components:
                </span>
                <div className="space-y-1 sm:space-y-1.5">
                  {currentBaseOption.components.map((comp, idx) => {
                    const ing = resolveIngredient(comp);
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg sm:rounded-xl border border-(--color-highlight)/15 bg-(--color-highlight)/5 px-2.5 py-1.5 text-xs text-(--color-text-main)"
                      >
                        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 pr-2">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-(--color-highlight)" />
                          <span className="font-semibold truncate">{ing.name}</span>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 text-[0.7rem] sm:text-xs text-(--color-text-main)/75">
                          {ing.quantity && (
                            <span className="whitespace-nowrap">{ing.quantity}</span>
                          )}
                          {ing.grams && (
                            <span className="font-bold whitespace-nowrap">{ing.grams}g</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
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

          {onAddToCart && (
            <button
              type="button"
              disabled={added}
              onClick={handleAddDish}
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
