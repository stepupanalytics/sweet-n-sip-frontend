import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  LuPencil,
  LuLoaderCircle,
  LuArrowRight,
  LuCalendarDays,
  LuClock3,
  LuBike,
  LuStore,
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
  openCart,
  handleSubmit,
  unavailableLineKeys = [],
  hasUnavailableItems = false,
  removeUnavailableItems,
}) {
  const { t } = useTranslation();
  const fulfillmentType = formData?.fulfillment_type || cart?.fulfillment_type || "delivery";
  const requestedDate = formData?.requested_date || cart?.requested_date;
  const requestedTime = formData?.requested_time || cart?.requested_time;
  const isDelivery = fulfillmentType === "delivery";

  const cartItems = cart?.items;
  // Same rule the backend uses for the saved order, so the numbers match after step 1
  const nutritionSummary = useMemo(() => sumNutrition(cartItems), [cartItems]);

  return (
    <aside className="h-fit space-y-3.5 sm:space-y-4 lg:sticky lg:top-24 xl:top-28">
      <div className="rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-4 sm:p-5 md:p-6 shadow-[0_16px_36px_rgba(27,56,43,0.06)] backdrop-blur-xs">
        <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-3 sm:pb-3.5">
          <h2 className="text-sm sm:text-base font-bold text-(--color-text-main)">
            {t("checkout.orderSummary", { defaultValue: "Order Summary" })}
          </h2>
          <button
            id="checkout-edit-cart-btn"
            type="button"
            onClick={openCart}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-(--color-highlight) transition hover:underline"
          >
            <LuPencil className="h-3.5 w-3.5" />
            {t("checkout.editCart", { defaultValue: "Edit Cart" })}
          </button>
        </div>

        {/* Fulfillment & Timing Quick Overview */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 px-3 py-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-(--color-text-main)">
            {isDelivery ? (
              <LuBike className="h-3.5 w-3.5 text-(--color-highlight)" />
            ) : (
              <LuStore className="h-3.5 w-3.5 text-(--color-highlight)" />
            )}
            <span>
              {isDelivery
                ? t("checkout.delivery", { defaultValue: "Delivery" })
                : t("checkout.pickup", { defaultValue: "Pickup" })}
            </span>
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
          {isDelivery && (
            <div className="flex justify-between text-(--color-text-main)/75">
              <span>{t("checkout.deliveryFee", { defaultValue: "Delivery" })}</span>
              <span className="text-xs italic text-(--color-text-main)/60">
                {t("checkout.deliveryCalculated", { defaultValue: "Calculated at next step" })}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between border-t border-(--color-highlight)/12 pt-2.5 text-sm sm:text-base font-bold text-(--color-highlight)">
            <span>{t("checkout.estimatedTotal", { defaultValue: "Estimated Total" })}</span>
            <span>{formatEur(subtotal)}</span>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="mt-3 text-[0.72rem] leading-relaxed text-(--color-text-main)/55">
          {t("checkout.priceDisclaimer", {
            defaultValue:
              "Prices are in EUR (€) and include VAT. Final payment is processed securely via Mollie.",
          })}
        </p>

        {/* Desktop Submit Button */}
        <div className="mt-4 sm:mt-5 hidden lg:block">
          <button
            id="checkout-submit-btn"
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || hasUnavailableItems}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(27,56,43,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(27,56,43,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
          >
            {isSubmitting ? (
              <>
                <LuLoaderCircle className="h-5 w-5 animate-spin" />
                <span>
                  {t("checkout.submitting", { defaultValue: "Processing your order..." })}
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
        </div>
      </div>

      {/* Restaurant Badge & Security Assurance */}
      <div className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/35 p-3 text-center text-xs text-(--color-text-main)/70">
        <p className="m-0 font-semibold uppercase tracking-wider text-(--color-highlight)">
          {Restaurant_Name}
        </p>
        <p className="m-0 mt-0.5">
          Authentic Mediterranean Cuisine • Prepared Fresh • Safe & Secure Checkout
        </p>
      </div>
    </aside>
  );
}
