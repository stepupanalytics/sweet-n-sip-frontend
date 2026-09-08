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
    <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-5 shadow-xs backdrop-blur-md sm:p-6">
      {/* Top Meta Badges */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-(--color-highlight)/10 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {/* Order Kind Badge */}
          <span className="inline-flex items-center gap-1 rounded-full bg-(--color-component-background)/60 px-3 py-1 text-xs font-semibold text-(--color-text-main)">
            <LuCalendarDays className="h-3.5 w-3.5 text-(--color-highlight)" />
            <span>
              {isScheduled
                ? t("trackOrder.scheduledBadge", { defaultValue: "Scheduled Booking" })
                : t("trackOrder.todayBadge", { defaultValue: "Today Order" })}
            </span>
          </span>

          {/* Payment Status Badge */}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              isPaid
                ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                : "bg-amber-500/15 text-amber-800 dark:text-amber-300"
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
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-(--color-highlight)/20 bg-(--color-component-background)/40 px-3 py-1 text-xs font-semibold text-(--color-highlight) transition hover:bg-(--color-highlight) hover:text-(--color-background)"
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
      <div className="grid grid-cols-1 gap-4 border-b border-(--color-highlight)/10 pb-5 sm:grid-cols-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
            {t("paymentStep.orderReference", { defaultValue: "Order Reference" })}
          </span>
          <p className="m-0 mt-1 font-mono text-base font-bold text-(--color-highlight)">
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

        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
            {t("trackOrder.estimatedReady", { defaultValue: "Requested For" })}
          </span>
          <p className="m-0 mt-1 flex items-center gap-1.5 font-semibold text-(--color-text-main)">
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
      <div className="grid grid-cols-1 gap-4 border-b border-(--color-highlight)/10 py-4 sm:grid-cols-2">
        {/* Customer contact details */}
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
            {t("paymentStep.contactDetails", { defaultValue: "Customer Details" })}
          </span>
          <div className="mt-1 space-y-1 text-xs sm:text-sm">
            {(customerName || customerPhone) && (
              <p className="m-0 flex items-center gap-1.5 font-medium text-(--color-text-main)">
                <LuUser className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                <span>{[customerName, customerPhone].filter(Boolean).join(" • ")}</span>
              </p>
            )}
            {customerEmail && (
              <p className="m-0 pl-5 text-xs text-(--color-text-main)/75">{customerEmail}</p>
            )}
          </div>
        </div>

        {/* Fulfillment location / delivery address */}
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
            {isDelivery
              ? t("trackOrder.deliveryAddressLabel", { defaultValue: "Delivery Address" })
              : t("trackOrder.pickupLocationLabel", { defaultValue: "Pickup Location" })}
          </span>
          <div className="mt-1 space-y-1 text-xs sm:text-sm text-(--color-text-main)/85">
            {isDelivery ? (
              addressLine || postalCode ? (
                <p className="m-0 flex items-start gap-1.5 font-medium">
                  <LuMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                  <span>{[addressLine, postalCode, city].filter(Boolean).join(", ")}</span>
                </p>
              ) : (
                <p className="m-0 text-xs italic text-(--color-text-main)/60">
                  Delivery Address Provided
                </p>
              )
            ) : (
              <div>
                <p className="m-0 flex items-start gap-1.5 font-bold text-(--color-highlight)">
                  <LuStore className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{location.name || "Belqees Restaurant"}</span>
                </p>
                {location.address && (
                  <p className="m-0 pl-5 text-xs text-(--color-text-main)/75">
                    {location.address}
                    {location.postal_code ? `, ${location.postal_code}` : ""}{" "}
                    {location.city || "Amsterdam"}
                  </p>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-3 pl-5 text-xs">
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
        <div className="border-b border-(--color-highlight)/10 py-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-(--color-highlight)">
            <LuNotebookText className="h-3.5 w-3.5" />
            <span>{t("trackOrder.orderNotes", { defaultValue: "Kitchen & Delivery Notes" })}:</span>
          </div>
          <p className="m-0 mt-1 italic text-(--color-text-main)/80 pl-5">"{orderNotes}"</p>
        </div>
      )}

      {/* Items Breakdown */}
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

          <ul className="m-0 mt-2 list-none space-y-2.5 p-0">
            {items.map((item, idx) => {
              const itemTotal =
                item.total !== undefined && item.total !== null
                  ? item.total
                  : (item.unit_price || 0) * (item.quantity || 1);

              return (
                <li
                  key={item.id || item.variant_id || idx}
                  className="flex items-center justify-between text-xs sm:text-sm"
                >
                  <span className="truncate pr-3">
                    <strong className="text-(--color-highlight)">{item.quantity}x</strong>{" "}
                    {item.title}
                  </span>
                  <span className="shrink-0 font-semibold text-(--color-text-main)">
                    {formatEUR(itemTotal)}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Total Amount Row */}
          <div className="mt-4 flex items-center justify-between border-t border-(--color-highlight)/12 pt-3">
            <span className="text-sm font-bold text-(--color-text-main)">
              {t("paymentStep.total", { defaultValue: "Total Amount" })}
            </span>
            <span className="font-mono text-lg font-bold text-(--color-highlight)">
              {formatEUR(totalAmount)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
