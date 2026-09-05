import { useTranslation } from "react-i18next";
import { LuPencil, LuLoaderCircle, LuArrowRight } from "react-icons/lu";
import { Restaurant_Name } from "../../utils/constants";

export default function CheckoutOrderSummary({
  cart,
  subtotal,
  formatEur,
  isScheduled,
  isSubmitting,
  openCart,
  handleSubmit,
}) {
  const { t } = useTranslation();

  return (
    <aside className="h-fit space-y-4 lg:sticky lg:top-28">
      <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-5 shadow-[0_16px_36px_rgba(87,16,32,0.06)] backdrop-blur-xs sm:p-6">
        <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-3.5">
          <h2 className="text-base font-bold text-(--color-text-main)">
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

        {/* Cart Items List */}
        <ul className="m-0 max-h-64 list-none divide-y divide-(--color-highlight)/8 overflow-y-auto p-0 py-1 [scrollbar-width:thin]">
          {cart.items.map(item => (
            <li key={item.variant_id} className="flex items-center justify-between py-2 text-sm">
              <div className="min-w-0 pr-3">
                <p className="m-0 truncate font-semibold text-(--color-text-main)">
                  <span className="text-(--color-highlight)">{item.quantity}x</span> {item.title}
                </p>
                <p className="m-0 text-xs text-(--color-text-main)/60">
                  {formatEur(item.unit_price)} {t("cart.per_unit", { defaultValue: "each" })}
                </p>
              </div>
              <span className="shrink-0 font-bold text-(--color-text-main)">
                {formatEur(item.unit_price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        {/* Price Breakdown */}
        <div className="space-y-1.5 border-t border-(--color-highlight)/12 pt-3 text-sm">
          <div className="flex justify-between text-(--color-text-main)/75">
            <span>{t("checkout.subtotal", { defaultValue: "Subtotal" })}</span>
            <span className="font-semibold text-(--color-text-main)">{formatEur(subtotal)}</span>
          </div>
          <div className="flex justify-between text-(--color-text-main)/75">
            <span>{t("checkout.deliveryFee", { defaultValue: "Delivery" })}</span>
            <span className="text-xs italic text-(--color-text-main)/60">
              {t("checkout.deliveryCalculated", { defaultValue: "Calculated at next step" })}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-(--color-highlight)/12 pt-2.5 text-base font-bold text-(--color-highlight)">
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
        <div className="mt-5 hidden lg:block">
          <button
            id="checkout-submit-btn"
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(87,16,32,0.28)] transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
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
      <div className="rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/35 p-3 text-center text-xs text-(--color-text-main)/70">
        <p className="m-0 font-semibold uppercase tracking-wider text-(--color-highlight)">
          {Restaurant_Name}
        </p>
        <p className="m-0 mt-0.5">
          Authentic Yemeni Cuisine • Prepared Fresh • Safe & Secure Checkout
        </p>
      </div>
    </aside>
  );
}
