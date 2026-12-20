import { useTranslation } from "../../translations/en";
import { LuFlame, LuInfo, LuScale } from "react-icons/lu";

/**
 * Nutrition grid shared by the dish modal, the meal builder, the cart and order views.
 * Renders nothing when `nutrition` is null.
 * @param {{
 *   nutrition: import("../../utils/nutrition").Nutrition | null,
 *   title?: string,
 *   totalGrams?: number | null,
 *   badge?: string,
 *   skippedCount?: number,
 *   showExtrasNote?: boolean,
 *   compact?: boolean,
 *   className?: string,
 * }} props
 */
export default function NutritionSummary({
  nutrition,
  title,
  totalGrams = null,
  badge,
  skippedCount = 0,
  showExtrasNote = false,
  compact = false,
  className = "rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/35 p-3 sm:p-3.5",
}) {
  const { t } = useTranslation();
  if (!nutrition) return null;

  const primary = [
    { key: "calories", label: t("dish.calories", { defaultValue: "Calories" }), unit: "kcal" },
    { key: "protein", label: t("dish.protein", { defaultValue: "Protein" }), unit: "g" },
    { key: "carbs", label: t("dish.carbs", { defaultValue: "Carbs" }), unit: "g" },
    { key: "fat", label: t("dish.fat", { defaultValue: "Fat" }), unit: "g" },
  ];
  const secondary = [
    { key: "sugar", label: t("dish.sugar", { defaultValue: "Sugar" }) },
    { key: "saturatedFat", label: t("dish.saturated_fat", { defaultValue: "Sat. Fat" }) },
    { key: "fiber", label: t("dish.fiber", { defaultValue: "Fiber" }) },
    { key: "salt", label: t("dish.salt", { defaultValue: "Salt" }) },
  ];
  const rightBadge = badge || (totalGrams ? `~${totalGrams}g` : null);

  return (
    <div className={className}>
      <div className="@container">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
            <LuFlame className="h-3.5 w-3.5" />
            <span>{title || t("cart.total_nutrition", { defaultValue: "Total Nutrition" })}</span>
          </div>
          {rightBadge && (
            <div className="flex items-center gap-1 text-[0.7rem] font-semibold text-(--color-text-main)/75">
              <LuScale className="h-3 w-3 text-(--color-highlight)" />
              <span>{rightBadge}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-4 gap-1.5 text-center">
          {primary.map(({ key, label, unit }) => (
            <div
              key={key}
              className="rounded-lg border border-(--color-highlight)/10 bg-(--color-background)/70 p-1.5"
            >
              <span className="block truncate text-[0.6rem] font-medium uppercase text-(--color-text-main)/60">
                {label}
              </span>
              <span
                className={`mt-0.5 block text-xs font-bold @xs:text-sm ${
                  key === "calories" ? "text-(--color-highlight)" : "text-(--color-text-main)"
                }`}
              >
                {nutrition[key] ?? "â€”"}
                {unit === "kcal" ? <span className="text-[0.55rem] font-normal"> kcal</span> : unit}
              </span>
            </div>
          ))}
        </div>

        {!compact && (
          <div className="mt-1.5 grid grid-cols-2 gap-1.5 text-center text-xs @xs:grid-cols-4">
            {secondary.map(({ key, label }) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-md bg-(--color-background)/45 px-1.5 py-1 text-[0.68rem] text-(--color-text-main)/75 @xs:justify-center @xs:gap-1"
              >
                <span>{label}:</span>
                <strong className="font-semibold text-(--color-text-main)">
                  {nutrition[key] ?? "â€”"}g
                </strong>
              </div>
            ))}
          </div>
        )}

        {(skippedCount > 0 || showExtrasNote) && (
          <div className="mt-2 space-y-0.5 text-[0.68rem] leading-relaxed text-(--color-text-main)/60">
            {skippedCount > 0 && (
              <p className="m-0 flex items-start gap-1">
                <LuInfo className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  {t("dish.excludes_items", {
                    count: skippedCount,
                    defaultValue: "Excludes {{count}} items without nutrition data",
                  })}
                </span>
              </p>
            )}
            {showExtrasNote && (
              <p className="m-0 flex items-start gap-1">
                <LuInfo className="mt-0.5 h-3 w-3 shrink-0" />
                <span>
                  {t("dish.extras_not_included", {
                    defaultValue: "Add-ons and extra sauces are not included in nutrition.",
                  })}
                </span>
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
