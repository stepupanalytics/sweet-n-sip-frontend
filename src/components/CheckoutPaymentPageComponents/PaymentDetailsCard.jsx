import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  LuShieldCheck,
  LuCalendarDays,
  LuClock3,
  LuStore,
  LuBike,
  LuUser,
  LuMapPin,
} from "react-icons/lu";
import { formatMoney } from "../../utils/slotHelper";
import LineSelections from "../Cart/LineSelections";
import NutritionSummary from "../Nutrition/NutritionSummary";
import { sumNutrition } from "../../utils/nutrition";
import { hasBuildExtras } from "../../utils/cartLine";

function getOrderItems(order) {
  if (Array.isArray(order?.items)) return order.items;
  if (Array.isArray(order?.order?.items)) return order.order.items;
  return [];
}

export default function PaymentDetailsCard({ order, showDemoNotice = true }) {
  const { t } = useTranslation();
  // Pay responses have no order-level nutrition: total the saved lines the same way
  const nutritionSummary = useMemo(() => sumNutrition(getOrderItems(order)), [order]);

  if (!order) return null;

  const displayId =
    order.display_id ||
    order.order?.display_id ||
    order.order_id ||
    order.id ||
    order.order?.id ||
    "";
  const fulfillmentType = order.fulfillment_type || order.order?.fulfillment_type || "pickup";
  const isDelivery = fulfillmentType === "delivery";
  const requestedDate = order.requested_date || order.order?.requested_date || "";
  const requestedTime = order.requested_time || order.order?.requested_time || "";
  const items = getOrderItems(order);
  const customerName = order.customer_name || order.order?.customer_name || "";
  const customerPhone = order.customer_phone || order.order?.customer_phone || "";
  const customerEmail = order.customer_email || order.email || order.order?.email || "";
  const shippingAddress = order.shipping_address || order.order?.shipping_address;
  const addressLine = shippingAddress?.address_1 || order.address || order.order?.address || "";
  const postalCode =
    shippingAddress?.postal_code || order.postal_code || order.order?.postal_code || "";
  const totalAmount =
    order.total !== undefined && order.total !== null
      ? order.total
      : order.order?.total !== undefined && order.order?.total !== null
        ? order.order.total
        : 0;

  return (
    <div className="w-full text-left">
      <div className="@container rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-4 sm:p-6 md:p-7 shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md">
        {/* Header Grid: Order Ref, Fulfillment, Time (columns follow the card width, not the viewport) */}
        <div className="grid grid-cols-1 gap-3.5 border-b border-(--color-highlight)/10 pb-4 @xs:grid-cols-2 @lg:grid-cols-[0.9fr_1.1fr_1.5fr] sm:gap-4 sm:pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.orderReference", { defaultValue: "Order Reference" })}
            </span>
            <p className="m-0 mt-1 font-mono text-base font-bold text-(--color-highlight) wrap-anywhere">
              #{displayId}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.fulfillmentType", { defaultValue: "Fulfillment Type" })}
            </span>
            <p className="m-0 mt-1 flex items-center gap-1.5 font-semibold text-(--color-text-main)">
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

          <div className="@xs:col-span-2 @lg:col-span-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.requestedTime", { defaultValue: "Requested Time" })}
            </span>
            <p className="m-0 mt-1 flex flex-wrap items-center gap-1.5 font-semibold text-(--color-text-main)">
              <LuCalendarDays className="h-4 w-4 text-(--color-highlight) shrink-0" />
              <span>{requestedDate}</span>
              {requestedTime && (
                <>
                  <LuClock3 className="ml-1 h-4 w-4 text-(--color-highlight) shrink-0" />
                  <span>{requestedTime}</span>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Customer Details */}
        {(customerName || customerPhone || customerEmail || (isDelivery && addressLine)) && (
          <div className="border-b border-(--color-highlight)/10 py-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.contactDetails", { defaultValue: "Customer Details" })}
            </span>
            <div className="mt-1 space-y-1 text-xs sm:text-sm">
              {(customerName || customerPhone) && (
                <p className="m-0 flex items-start gap-1.5 font-medium text-(--color-text-main)">
                  <LuUser className="mt-0.5 h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                  <span className="min-w-0 wrap-break-word">
                    {[customerName, customerPhone].filter(Boolean).join(" • ")}
                  </span>
                </p>
              )}
              {customerEmail && (
                <p className="m-0 pl-5 text-xs text-(--color-text-main)/75 wrap-anywhere">
                  {customerEmail}
                </p>
              )}
              {isDelivery && (addressLine || postalCode) && (
                <p className="m-0 flex items-start gap-1.5 text-xs text-(--color-text-main)/75">
                  <LuMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                  <span className="min-w-0 wrap-break-word">
                    {[addressLine, postalCode].filter(Boolean).join(", ")}
                  </span>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Order Items */}
        {items.length > 0 && (
          <div className="pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                {t("paymentStep.itemsSummary", { defaultValue: "Order Items" })}
              </span>
              <span className="text-xs text-(--color-text-main)/60">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </div>

            <ul className="m-0 mt-2 list-none space-y-2 p-0">
              {items.map((item, idx) => {
                const itemTotal =
                  item.total !== undefined && item.total !== null
                    ? item.total
                    : (item.unit_price || 0) * (item.quantity || 1);
                return (
                  <li
                    key={item.id || item.variant_id || idx}
                    className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                  >
                    <span className="min-w-0 flex-1 wrap-break-word">
                      <span className="block">
                        <strong className="text-(--color-highlight)">{item.quantity}x</strong>{" "}
                        {item.title}
                      </span>
                      <LineSelections item={item} />
                    </span>
                    <span className="shrink-0 font-semibold text-(--color-text-main)">
                      {formatMoney(itemTotal)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <NutritionSummary
              nutrition={nutritionSummary.nutrition}
              title={t("dish.order_nutrition", { defaultValue: "Order Nutrition" })}
              skippedCount={nutritionSummary.nutrition_lines_skipped}
              showExtrasNote={items.some(hasBuildExtras)}
              compact
              className="mt-4 rounded-xl border border-(--color-highlight)/15 bg-(--color-component-background)/30 p-3"
            />

            {/* Total Row */}
            <div className="mt-4 flex items-center justify-between border-t border-(--color-highlight)/12 pt-3">
              <span className="text-sm font-bold text-(--color-text-main)">
                {t("paymentStep.total", { defaultValue: "Total Amount" })}
              </span>
              <span className="font-mono text-lg font-bold text-(--color-highlight)">
                {formatMoney(totalAmount)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Demo Notice Alert */}
      {showDemoNotice && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/35 p-4 text-xs text-(--color-text-main)/80">
          <LuShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-(--color-highlight)" />
          <div>
            <p className="m-0 font-semibold text-(--color-highlight)">
              {t("paymentStep.demoNoticeTitle", { defaultValue: "Demo / POC Mode" })}
            </p>
            <p className="m-0 mt-0.5 leading-relaxed text-(--color-text-main)/75">
              {t("paymentStep.demoNotice", {
                defaultValue:
                  "External payment gateway redirects are disabled in this demo. Confirming sets the order directly to placed in the kitchen queue.",
              })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
