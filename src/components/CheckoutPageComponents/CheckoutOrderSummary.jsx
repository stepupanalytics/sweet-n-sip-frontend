import { useMemo } from "react";
import { useTranslation } from "../../translations/en";
import {
  LuPencil,
  LuLoaderCircle,
  LuArrowRight,
  LuCalendarDays,
  LuClock3,
  LuStore,
  LuShieldCheck,
} from "react-icons/lu";
import { Restaurant_Name } from "../../utils/constants";
import { sumNutrition } from "../../utils/nutrition";
import { getCartLineKey, hasBuildExtras } from "../../utils/cartLine";
import LineSelections from "../Cart/LineSelections";
import NutritionSummary from "../Nutrition/NutritionSummary";

export default function CheckoutOrderSummary({
  cart,
  subtotal,
  formatEur,
  formData,
  isScheduled,
  isSubmitting,
  isStoreOpen,
  openCart,
  handleSubmit,
  unavailableLineKeys = [],
  hasUnavailableItems = false,
  removeUnavailableItems,
}) {
  const { t } = useTranslation();
  const requestedDate = formData?.requested_date;
  const requestedTime = formData?.requested_time;

  const cartItems = cart?.items;
  // Same rule the backend uses for the saved order, so the numbers match after step 1
  const nutritionSummary = useMemo(() => sumNutrition(cartItems), [cartItems]);

  return (
    <aside className="space-y-3.5 sm:space-y-4 lg:sticky lg:top-6 lg:self-start">
      <div className="rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-5 sm:p-6 shadow-[0_16px_36px_rgba(20,26,68,0.06)] backdrop-blur-xs">
        <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-3 sm:pb-3.5">
          <h2 className="text-base font-bold text-(--color-text-main)">
            {t("checkout.orderSummary", { defaultValue: "Order Summary" })}
          </h2>
          <button
            id="checkout-edit-cart-btn"
            type="button"
            onClick={openCart}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-(--color-highlight) transition hover:bg-(--color-highlight)/8"
          >
            <LuPencil className="h-3.5 w-3.5" />
            {t("checkout.editCart", { defaultValue: "Edit bag" })}
          </button>
        </div>

        {/* Fulfillment Quick Overview */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/35 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-(--color-text-main)">
            <LuStore className="h-3.5 w-3.5 text-(--color-highlight)" />
            <span>{t("checkout.pickup", { defaultValue: "Pickup at shop" })}</span>
          </div>
          {requestedDate && requestedTime && (
            <div className="flex items-center gap-1.5 text-(--color-text-main)/80 font-medium">
              <LuCalendarDays className="h-3.5 w-3.5 text-(--color-highlight)" />
              <span>{requestedDate}</span>
              <LuClock3 className="ml-0.5 sm:ml-1 h-3.5 w-3.5 text-(--color-highlight)" />
              <span>{requestedTime}</span>
            </div>
          )}
        </div>

        {/* Unavailable items warning */}
        {hasUnavailableItems && (
          <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
            <p className="m-0 font-medium leading-relaxed">
              {t("cart.itemUnavailable", {
                defaultValue: "Some items in your cart are no longer available at this location",
              })}
            </p>
            {removeUnavailableItems && (
              <button
                type="button"
                id="checkout-remove-unavailable-btn"
                onClick={removeUnavailableItems}
                className="mt-2 w-full cursor-pointer rounded-lg bg-amber-600 px-2.5 py-1 text-center text-xs font-semibold text-white shadow-xs transition hover:bg-amber-700"
              >
                {t("cart.removeUnavailable", {
                  defaultValue: "Remove unavailable items",
                })}
              </button>
            )}
          </div>
        )}

        {/* Cart Items List */}
        <ul className="m-0 max-h-56 sm:max-h-64 list-none divide-y divide-(--color-highlight)/8 overflow-y-auto p-0 py-1 [scrollbar-width:thin]">
          {cart.items.map(item => {
            const isUnavailable = unavailableLineKeys.includes(getCartLineKey(item));
            return (
              <li
                key={getCartLineKey(item)}
                className={`flex items-center justify-between py-2 text-xs sm:text-sm ${
                  isUnavailable ? "bg-amber-500/5 rounded-lg px-1.5" : ""
                }`}
              >
                <div className="min-w-0 pr-2 sm:pr-3">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="m-0 truncate font-semibold text-(--color-text-main)">
                      <span className="text-(--color-highlight)">{item.quantity}x</span>{" "}
                      {item.title}
                    </p>
                    {isUnavailable && (
                      <span
                        data-testid="checkout-item-unavailable-badge"
                        className="inline-flex items-center rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.2 text-[0.65rem] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400"
                      >
                        {t("dish.unavailable", { defaultValue: "Unavailable" })}
                      </span>
                    )}
                  </div>
                  <LineSelections item={item} />
                  <p className="m-0 text-[0.72rem] sm:text-xs text-(--color-text-main)/60">
                    {formatEur(item.unit_price)} {t("cart.per_unit", { defaultValue: "each" })}
                  </p>
                </div>
                <span className="shrink-0 font-bold text-(--color-text-main)">
                  {formatEur(item.unit_price * item.quantity)}
                </span>
              </li>
            );
          })}
        </ul>

        {/* Total cart nutrition: extras never counted, lines without data skipped */}
        <NutritionSummary
          nutrition={nutritionSummary.nutrition}
          totalGrams={nutritionSummary.total_grams}
          skippedCount={nutritionSummary.nutrition_lines_skipped}
          showExtrasNote={cart.items.some(hasBuildExtras)}
          title={t("cart.total_nutrition", { defaultValue: "Total Nutrition" })}
          className="mt-3 rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/35 p-3 sm:p-3.5"
        />

        {/* Price Breakdown */}
        <div className="mt-3.5 space-y-1.5 border-t border-(--color-highlight)/12 pt-3 text-xs sm:text-sm">
          <div className="flex justify-between text-(--color-text-main)/75">
            <span>{t("checkout.subtotal", { defaultValue: "Subtotal" })}</span>
            <span className="font-semibold text-(--color-text-main)">{formatEur(subtotal)}</span>
          </div>
          <div className="flex justify-between text-(--color-text-main)/75">
            <span>{t("checkout.collectionFee", { defaultValue: "Pickup" })}</span>
            <span className="font-semibold text-emerald-700">
              {t("checkout.free", { defaultValue: "Free" })}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-(--color-highlight)/12 pt-2.5 text-sm sm:text-base font-bold text-(--color-highlight)">
            <span>{t("checkout.estimatedTotal", { defaultValue: "Total (incl. VAT)" })}</span>
            <span className="font-mono tabular-nums">{formatEur(subtotal)}</span>
          </div>
        </div>

        {/* Desktop Submit Button + calm waiting notice */}
        <div className="mt-4 sm:mt-5 hidden lg:block space-y-2.5">
          <button
            id="checkout-submit-btn"
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || hasUnavailableItems || !isStoreOpen}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:translate-y-0"
          >
            {isSubmitting ? (
              <>
                <LuLoaderCircle className="h-5 w-5 animate-spin" />
                <span>
                  {t("checkout.submitting", { defaultValue: "Preparing secure checkout..." })}
                </span>
              </>
            ) : (
              <>
                <span>
                  {isScheduled
                    ? t("checkout.submitScheduled", { defaultValue: "Submit Scheduled Order" })
                    : t("checkout.submitImmediate", { defaultValue: "Proceed to Payment" })}
                </span>
                <LuArrowRight className="h-5 w-5" />
              </>
            )}
          </button>

          {isSubmitting ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-950"
            >
              <LuClock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <p className="m-0">
                <strong className="font-semibold">Hold tight:</strong>{" "}
                We&apos;re reserving your items and setting up secure payment. This can take a few
                seconds â€” please don&apos;t refresh or press back.
              </p>
            </div>
          ) : (
            <p className="m-0 flex items-center justify-center gap-1.5 text-[0.72rem] text-(--color-text-main)/55">
              <LuShieldCheck className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)/70" />
              <span>
                {t("checkout.priceDisclaimer", {
                  defaultValue: "No charge yet â€” you'll review and pay on the next step.",
                })}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Restaurant Badge & Security Assurance */}
      <div className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/35 p-3 text-center text-xs text-(--color-text-main)/70">
        <p className="m-0 font-semibold uppercase tracking-wider text-(--color-highlight)">
          {Restaurant_Name}
        </p>
        <p className="m-0 mt-0.5">
          Made fresh to order. Secure checkout.
        </p>
      </div>
    </aside>
  );
}
