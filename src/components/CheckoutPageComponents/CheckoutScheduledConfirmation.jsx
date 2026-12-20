import { useTranslation } from "../../translations/en";
import { Link } from "react-router-dom";
import {
  LuCheck,
  LuCalendarDays,
  LuClock3,
  LuArrowLeft,
  LuBike,
  LuStore,
  LuNavigation,
} from "react-icons/lu";
import LineSelections from "../Cart/LineSelections";
import NutritionSummary from "../Nutrition/NutritionSummary";
import { sumNutrition } from "../../utils/nutrition";
import { hasBuildExtras } from "../../utils/cartLine";

export default function CheckoutScheduledConfirmation({
  scheduledConfirmation,
  formData,
  formatEur,
  handleReturnHome,
}) {
  const { t } = useTranslation();
  const order = scheduledConfirmation.order || {};
  const targetOrderId = scheduledConfirmation.order_id || order.id || "";
  const displayId = order.display_id || targetOrderId || "Received";
  const requestedDate =
    scheduledConfirmation.requested_date || order.requested_date || formData.requested_date;
  const requestedTime =
    scheduledConfirmation.requested_time || order.requested_time || formData.requested_time;
  const fulfillmentType =
    scheduledConfirmation.fulfillment_type ||
    order.fulfillment_type ||
    formData.fulfillment_type ||
    "delivery";
  const isDelivery = fulfillmentType === "delivery";
  const items = order.items || [];
  // The step-1 order has no order-level nutrition: total the saved lines (same result)
  const nutritionSummary = sumNutrition(items);

  return (
    <main className="relative isolate min-h-[80vh] overflow-hidden bg-(--color-background) py-8 sm:py-12 md:py-16 text-(--color-text-main)">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,109,83,0.12),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(20,26,68,0.1),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-(--color-component-background)/40 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl px-3 sm:px-6 lg:px-8">
        <div className="rounded-3xl sm:rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-5 shadow-[0_24px_48px_rgba(20,26,68,0.09)] backdrop-blur-md sm:p-8 md:p-10 text-center">
          <div className="mx-auto mb-4 sm:mb-5 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 shadow-inner">
            <LuCheck className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>

          <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-3 sm:px-4 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
            {t("checkout.scheduledSuccess.badge", {
              defaultValue: "Scheduled Order Request Received",
            })}
          </p>

          <h1 className="mt-3.5 sm:mt-4 text-xl font-bold tracking-tight text-(--color-text-main) sm:text-2xl md:text-3xl lg:text-4xl">
            {t("checkout.scheduledSuccess.title", { defaultValue: "Thank You For Your Order!" })}
          </h1>

          <div className="mx-auto mt-3.5 sm:mt-4 max-w-xl rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/60 p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed text-(--color-text-main)">
            <p className="m-0 font-medium">
              {t("checkout.scheduledSuccess.message", {
                defaultValue:
                  "Your scheduled order request has been received. You will receive an email once the restaurant accepts or rejects your order.",
              })}
            </p>
          </div>

          {/* Order Details Card */}
          <div className="mt-6 sm:mt-8 rounded-2xl sm:rounded-3xl border border-(--color-highlight)/12 bg-(--color-background) p-4 text-left text-xs sm:text-sm shadow-xs sm:p-6">
            <div className="grid grid-cols-1 gap-3.5 border-b border-(--color-highlight)/10 pb-4 sm:grid-cols-[0.9fr_1.1fr_1.5fr] sm:gap-4 sm:pb-5">
              <div>
                <span className="text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                  {t("checkout.scheduledSuccess.orderIdLabel", { defaultValue: "Order Reference" })}
                </span>
                <p className="m-0 mt-0.5 sm:mt-1 font-mono text-sm sm:text-base font-bold text-(--color-highlight)">
                  #{displayId}
                </p>
              </div>
              <div>
                <span className="text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                  {t("checkout.scheduledSuccess.fulfillmentLabel", {
                    defaultValue: "Fulfillment Type",
                  })}
                </span>
                <p className="m-0 mt-0.5 sm:mt-1 flex items-center gap-1.5 font-semibold text-(--color-text-main)">
                  {isDelivery ? (
                    <LuBike className="h-4 w-4 text-(--color-highlight)" />
                  ) : (
                    <LuStore className="h-4 w-4 text-(--color-highlight)" />
                  )}
                  <span>
                    {isDelivery
                      ? t("checkout.delivery", { defaultValue: "Delivery" })
                      : t("checkout.pickup", { defaultValue: "Pickup" })}
                  </span>
                </p>
              </div>
              <div>
                <span className="text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                  {t("checkout.scheduledSuccess.scheduledForLabel", {
                    defaultValue: "Requested Order Time",
                  })}
                </span>
                <p className="m-0 mt-0.5 sm:mt-1 flex flex-wrap items-center gap-1.5 font-semibold text-(--color-text-main)">
                  <LuCalendarDays className="h-4 w-4 text-(--color-highlight) shrink-0" />
                  <span>{requestedDate}</span>
                  <LuClock3 className="ml-1.5 h-4 w-4 text-(--color-highlight) shrink-0" />
                  <span>{requestedTime}</span>
                </p>
              </div>
            </div>

            <div className="border-b border-(--color-highlight)/10 py-3.5 sm:py-4">
              <span className="text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                {t("checkout.scheduledSuccess.contactLabel", {
                  defaultValue: "Contact & Details",
                })}
              </span>
              <p className="m-0 mt-0.5 sm:mt-1 font-semibold text-(--color-text-main)">
                {order.customer_name || formData.name} â€¢ {order.customer_phone || formData.phone}
              </p>
              {isDelivery && (
                <p className="m-0 mt-0.5 text-xs text-(--color-text-main)/75">
                  {order.shipping_address?.address_1 || formData.address},{" "}
                  {order.shipping_address?.postal_code || formData.postal_code}
                </p>
              )}
              <p className="m-0 mt-0.5 text-xs text-(--color-text-main)/75">
                {order.email || formData.email}
              </p>
            </div>

            {items.length > 0 && (
              <div className="pt-3.5 sm:pt-4">
                <span className="text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                  {t("checkout.scheduledSuccess.summaryLabel", { defaultValue: "Order Items" })}
                </span>
                <ul className="m-0 mt-2 list-none space-y-1.5 sm:space-y-2 p-0">
                  {items.map((item, idx) => (
                    <li
                      key={item.id || item.line_key || idx}
                      className="flex justify-between text-xs sm:text-sm"
                    >
                      <span className="min-w-0 pr-3">
                        <span className="block">
                          <strong className="text-(--color-highlight)">{item.quantity}x</strong>{" "}
                          {item.title}
                        </span>
                        <LineSelections item={item} />
                      </span>
                      <span className="font-semibold text-(--color-text-main)">
                        {formatEur(item.total || item.unit_price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <NutritionSummary
                  nutrition={nutritionSummary.nutrition}
                  title={t("dish.order_nutrition", { defaultValue: "Order Nutrition" })}
                  skippedCount={nutritionSummary.nutrition_lines_skipped}
                  showExtrasNote={items.some(hasBuildExtras)}
                  compact
                  className="mt-3 rounded-xl border border-(--color-highlight)/15 bg-(--color-component-background)/30 p-3"
                />
                {order.total && (
                  <div className="mt-3 flex justify-between border-t border-(--color-highlight)/10 pt-3 text-sm font-bold text-(--color-highlight)">
                    <span>{t("checkout.subtotal", { defaultValue: "Total" })}</span>
                    <span>{formatEur(order.total)}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 sm:mt-8 flex flex-col items-center justify-center gap-2.5 sm:gap-3 sm:flex-row">
            {targetOrderId && (
              <Link
                to={`/track-order?order_id=${encodeURIComponent(targetOrderId)}`}
                id="scheduled-order-track-btn"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-7 py-3 sm:py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] sm:w-auto"
              >
                <LuNavigation className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>
                  {t("paymentStep.trackOrderBtn", { defaultValue: "View Order Tracking" })}
                </span>
              </Link>
            )}
            <button
              id="scheduled-order-return-btn"
              type="button"
              onClick={handleReturnHome}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3 sm:py-3.5 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40 sm:w-auto"
            >
              <LuArrowLeft className="h-4 w-4" />
              <span>{t("checkout.scheduledSuccess.button", { defaultValue: "Back to Home" })}</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
