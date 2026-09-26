import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuCalendarDays,
  LuClock3,
  LuStore,
  LuBike,
  LuUser,
  LuMapPin,
  LuNotebookText,
  LuPhone,
  LuCopy,
  LuCheck,
  LuNavigation,
  LuCreditCard,
} from "react-icons/lu";
import { formatEUR } from "../../utils/slotHelper";
import LineSelections from "../Cart/LineSelections";
import NutritionSummary from "../Nutrition/NutritionSummary";
import { hasBuildExtras } from "../../utils/cartLine";

export default function OrderDetailsSummary({ order }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const displayId = order.display_id || order.order_id || order.id || "";
  const rawStatus = (order.operational_status || order.status || "created").toLowerCase();
  const operationalStatus = rawStatus.replace(/_/g, "-");
  const fulfillmentType = order.fulfillment_type || "delivery";
  const isDelivery = fulfillmentType === "delivery";
  const orderKind = order.order_kind || (order.requested_date ? "scheduled" : "today");
  const isScheduled = orderKind === "scheduled";
  const items = Array.isArray(order.items) ? order.items : [];
  const customerName = order.customer_name || order.shipping_address?.first_name || "";
  const customerPhone = order.customer_phone || order.shipping_address?.phone || "";
  const customerEmail = order.customer_email || order.email || "";
  const shippingAddress = order.shipping_address;
  const addressLine = shippingAddress?.address_1 || order.address || "";
  const postalCode = shippingAddress?.postal_code || order.postal_code || "";
  const city = shippingAddress?.city || "Amsterdam";
  const location = order.location || {};
  const orderNotes = order.order_notes || "";
  const totalAmount = order.total !== undefined && order.total !== null ? order.total : 0;
  const isPaid =
    order.payment_status === "captured" ||
    order.paid_at ||
    [
      "placed",
      "preparing",
      "ready-for-delivery",
      "ready_for_delivery",
      "out-for-delivery",
      "out_for_delivery",
      "delivered",
      "ready-for-pickup",
      "ready_for_pickup",
      "picked-up",
      "picked_up",
    ].includes(operationalStatus);

  const handleCopyRef = async () => {
    if (!displayId) return;
    try {
      await navigator.clipboard.writeText(String(displayId));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-5 sm:p-6 md:p-7 shadow-[0_20px_40px_rgba(27,56,43,0.08)] backdrop-blur-md">
      {/* Top Meta Badges */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-(--color-highlight)/10 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Order Kind Badge */}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-(--color-component-background)/60 px-3 py-1 text-xs font-semibold text-(--color-text-main) border border-(--color-highlight)/10">
            <LuCalendarDays className="h-3.5 w-3.5 text-(--color-highlight)" />
            <span>
              {isScheduled
                ? t("trackOrder.scheduledBadge", { defaultValue: "Scheduled Booking" })
                : t("trackOrder.todayBadge", { defaultValue: "Today Order" })}
            </span>
          </span>

          {/* Payment Status Badge */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
              isPaid
                ? "border-emerald-500/25 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300"
                : "border-amber-500/25 bg-amber-500/12 text-amber-800 dark:text-amber-300"
            }`}
          >
            <LuCreditCard className="h-3.5 w-3.5" />
            <span>{isPaid ? "Paid & Confirmed" : "Payment Pending"}</span>
          </span>
        </div>

        {/* Copy Reference Button */}
        <button
          type="button"
          onClick={handleCopyRef}
          title={t("trackOrder.copyOrderRef", { defaultValue: "Copy Reference" })}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-(--color-highlight)/20 bg-(--color-component-background)/40 px-3 py-1.5 text-xs font-semibold text-(--color-highlight) transition duration-200 hover:bg-(--color-highlight) hover:text-(--color-background) active:scale-[0.98]"
        >
          {copied ? (
            <>
              <LuCheck className="h-3.5 w-3.5 text-emerald-500" />
              <span className="text-emerald-600 dark:text-emerald-400">
                {t("trackOrder.copied", { defaultValue: "Copied!" })}
              </span>
            </>
          ) : (
            <>
              <LuCopy className="h-3.5 w-3.5" />
              <span>{t("trackOrder.copyOrderRef", { defaultValue: "Copy Ref" })}</span>
            </>
          )}
        </button>
      </div>

      {/* Header Grid: Order Ref, Fulfillment, Requested Time */}
      <div className="grid grid-cols-1 gap-3 sm:gap-4 border-b border-(--color-highlight)/10 pb-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 p-3.5">
          <span className="text-[0.7rem] font-bold uppercase tracking-wider text-(--color-text-main)/60">
            {t("paymentStep.orderReference", { defaultValue: "Order Reference" })}
          </span>
          <p className="m-0 mt-1 font-mono text-base font-bold text-(--color-highlight)">
            #{displayId}
          </p>
        </div>

        <div className="rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 p-3.5">
          <span className="text-[0.7rem] font-bold uppercase tracking-wider text-(--color-text-main)/60">
            {t("paymentStep.fulfillmentType", { defaultValue: "Fulfillment Type" })}
          </span>
          <p className="m-0 mt-1 flex items-center gap-1.5 text-sm font-semibold text-(--color-text-main)">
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

        <div className="rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 p-3.5">
          <span className="text-[0.7rem] font-bold uppercase tracking-wider text-(--color-text-main)/60">
            {t("trackOrder.estimatedReady", { defaultValue: "Requested For" })}
          </span>
          <p className="m-0 mt-1 flex items-center gap-1.5 text-sm font-semibold text-(--color-text-main)">
            <LuCalendarDays className="h-4 w-4 text-(--color-highlight)" />
            <span>{order.requested_date || "Today"}</span>
            {order.requested_time && (
              <>
                <LuClock3 className="ml-1 h-4 w-4 text-(--color-highlight)" />
                <span>{order.requested_time}</span>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Customer & Location Information */}
      <div className="grid grid-cols-1 gap-4 border-b border-(--color-highlight)/10 py-5 sm:grid-cols-2">
        {/* Customer contact details */}
        <div className="rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/25 p-4">
          <span className="text-[0.7rem] font-bold uppercase tracking-wider text-(--color-text-main)/60">
            {t("paymentStep.contactDetails", { defaultValue: "Customer Details" })}
          </span>
          <div className="mt-2 space-y-1.5 text-xs sm:text-sm">
            {(customerName || customerPhone) && (
              <p className="m-0 flex items-center gap-2 font-medium text-(--color-text-main)">
                <LuUser className="h-4 w-4 shrink-0 text-(--color-highlight)" />
                <span>{[customerName, customerPhone].filter(Boolean).join(" • ")}</span>
              </p>
            )}
            {customerEmail && (
              <p className="m-0 pl-6 text-xs text-(--color-text-main)/75">{customerEmail}</p>
            )}
          </div>
        </div>

        {/* Fulfillment location / delivery address */}
        <div className="rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/25 p-4">
          <span className="text-[0.7rem] font-bold uppercase tracking-wider text-(--color-text-main)/60">
            {isDelivery
              ? t("trackOrder.deliveryAddressLabel", { defaultValue: "Delivery Address" })
              : t("trackOrder.pickupLocationLabel", { defaultValue: "Pickup Location" })}
          </span>
          <div className="mt-2 space-y-1 text-xs sm:text-sm text-(--color-text-main)/85">
            {isDelivery ? (
              addressLine || postalCode ? (
                <p className="m-0 flex items-start gap-2 font-medium">
                  <LuMapPin className="mt-0.5 h-4 w-4 shrink-0 text-(--color-highlight)" />
                  <span>{[addressLine, postalCode, city].filter(Boolean).join(", ")}</span>
                </p>
              ) : (
                <p className="m-0 text-xs italic text-(--color-text-main)/60">
                  Delivery Address Provided
                </p>
              )
            ) : (
              <div>
                <p className="m-0 flex items-start gap-2 font-bold text-(--color-highlight)">
                  <LuStore className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{location.name || "Belqees Restaurant"}</span>
                </p>
                {location.address && (
                  <p className="m-0 pl-6 text-xs text-(--color-text-main)/75">
                    {location.address}
                    {location.postal_code ? `, ${location.postal_code}` : ""}{" "}
                    {location.city || "Amsterdam"}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-3 pl-6 text-xs">
                  {location.phone && (
                    <a
                      href={`tel:${location.phone}`}
                      className="inline-flex items-center gap-1 font-semibold text-(--color-highlight) hover:underline"
                    >
                      <LuPhone className="h-3 w-3" />
                      <span>{location.phone}</span>
                    </a>
                  )}
                  {location.address && (
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(`${location.name || "Belqees"} ${location.address} Amsterdam`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-(--color-highlight) hover:underline"
                    >
                      <LuNavigation className="h-3 w-3" />
                      <span>{t("trackOrder.getDirections", { defaultValue: "Directions" })}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Order Notes if present */}
      {orderNotes && (
        <div className="border-b border-(--color-highlight)/10 py-4 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-(--color-highlight)">
            <LuNotebookText className="h-3.5 w-3.5" />
            <span>{t("trackOrder.orderNotes", { defaultValue: "Kitchen & Delivery Notes" })}:</span>
          </div>
          <p className="m-0 mt-1.5 italic text-(--color-text-main)/80 pl-5">"{orderNotes}"</p>
        </div>
      )}

      {/* Items Breakdown */}
      {items.length > 0 && (
        <div className="pt-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.itemsSummary", { defaultValue: "Order Items" })}
            </span>
            <span className="text-xs font-medium text-(--color-text-main)/60">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
          </div>

          <ul className="m-0 mt-3 list-none space-y-2.5 p-0">
            {items.map((item, idx) => {
              const itemTotal =
                item.total !== undefined && item.total !== null
                  ? item.total
                  : (item.unit_price || 0) * (item.quantity || 1);

              return (
                <li
                  key={item.id || item.variant_id || idx}
                  className="flex items-center justify-between rounded-xl bg-(--color-component-background)/20 px-3.5 py-2.5 text-xs sm:text-sm"
                >
                  <span className="min-w-0 truncate pr-3">
                    <span className="block">
                      <strong className="text-(--color-highlight)">{item.quantity}x</strong>{" "}
                      <span className="font-medium text-(--color-text-main)">{item.title}</span>
                    </span>
                    <LineSelections item={item} />
                  </span>
                  <span className="shrink-0 font-mono font-semibold text-(--color-text-main)">
                    {formatEUR(itemTotal)}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Order nutrition saved at order time (null for orders placed before this menu) */}
          <NutritionSummary
            nutrition={order.nutrition || null}
            title={t("dish.order_nutrition", { defaultValue: "Order Nutrition" })}
            skippedCount={order.nutrition_lines_skipped || 0}
            showExtrasNote={items.some(hasBuildExtras)}
            className="mt-4 rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/30 p-3.5"
          />

          {/* Total Amount Row */}
          <div className="mt-4 flex items-center justify-between border-t border-(--color-highlight)/12 pt-4">
            <span className="text-sm font-bold text-(--color-text-main)">
              {t("paymentStep.total", { defaultValue: "Total Amount" })}
            </span>
            <span className="font-mono text-xl font-bold text-(--color-highlight)">
              {formatEUR(totalAmount)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
