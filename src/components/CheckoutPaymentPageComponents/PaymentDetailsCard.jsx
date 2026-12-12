import { useTranslation } from "react-i18next";
import { LuStore, LuUser, LuCar } from "react-icons/lu";
import { formatMoney } from "../../utils/slotHelper";
import { Restaurant_Name } from "../../utils/constants";

function getItems(cart, fallbackItems) {
  if (Array.isArray(cart?.items) && cart.items.length > 0) {
    return cart.items;
  }
  return Array.isArray(fallbackItems) ? fallbackItems : [];
}

export default function PaymentDetailsCard({ cart, checkoutSession }) {
  const { t } = useTranslation();
  const items = getItems(cart, checkoutSession?.items);
  if (!cart && !checkoutSession) return null;

  const customerName =
    cart?.metadata?.customer_name ||
    cart?.shipping_address?.first_name ||
    checkoutSession?.customer?.name ||
    "";
  const customerPhone =
    cart?.metadata?.customer_phone ||
    cart?.shipping_address?.phone ||
    checkoutSession?.customer?.phone ||
    "";
  const customerEmail = cart?.email || checkoutSession?.customer?.email || "";
  const vehicleNumber =
    cart?.metadata?.vehicle_number || checkoutSession?.customer?.vehicle_number || "";

  const totalAmount =
    cart?.total !== undefined && cart?.total !== null
      ? Number(cart.total)
      : Number(checkoutSession?.subtotal ?? 0);

  return (
    <div className="w-full text-left">
      <div className="@container rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-4 sm:p-6 md:p-7 shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md">
        {/* Header Grid: Collection & Vehicle */}
        <div className="grid grid-cols-1 gap-3.5 border-b border-(--color-highlight)/10 pb-4 @xs:grid-cols-2 sm:gap-4 sm:pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.fulfillmentType", { defaultValue: "Collection" })}
            </span>
            <p className="m-0 mt-1 flex items-center gap-1.5 font-semibold text-(--color-text-main)">
              <LuStore className="h-4 w-4 text-(--color-highlight)" />
              <span>
                {t("checkout.pickupAtShop", {
                  defaultValue: "Pickup at {{name}}",
                  name: Restaurant_Name,
                })}
              </span>
            </p>
          </div>

          {vehicleNumber && (
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                {t("checkout.vehicleNumber", { defaultValue: "Vehicle Number" })}
              </span>
              <p className="m-0 mt-1 flex items-center gap-1.5 font-mono font-bold text-(--color-highlight)">
                <LuCar className="h-4 w-4 shrink-0" />
                <span>{vehicleNumber}</span>
              </p>
            </div>
          )}
        </div>

        {/* Customer Details */}
        {(customerName || customerPhone || customerEmail) && (
          <div className="border-b border-(--color-highlight)/10 py-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.contactDetails", { defaultValue: "Customer Details" })}
            </span>
            <div className="mt-1.5 space-y-1 text-xs sm:text-sm">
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
            </div>
          </div>
        )}

        {/* Order Items */}
        {items.length > 0 && (
          <div className="pt-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                {t("paymentStep.itemsSummary", { defaultValue: "Order Summary" })}
              </span>
              <span className="text-xs text-(--color-text-main)/60">
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </div>

            <ul className="m-0 mt-2.5 list-none space-y-2 p-0">
              {items.map((item, idx) => {
                const qty = Number(item.quantity) || 1;
                const unitPrice = Number(item.unit_price) || 0;
                const itemTotal =
                  item.total !== undefined && item.total !== null
                    ? Number(item.total)
                    : unitPrice * qty;
                const label =
                  item.variant_title && item.variant_title !== item.title
                    ? `${item.title} (${item.variant_title})`
                    : item.title || item.product_title || "Item";

                return (
                  <li
                    key={item.id || item.variant_id || idx}
                    className="flex items-start justify-between gap-3 text-xs sm:text-sm"
                  >
                    <span className="min-w-0 flex-1 wrap-break-word">
                      <strong className="text-(--color-highlight)">{qty}x</strong> {label}
                    </span>
                    <span className="shrink-0 font-semibold text-(--color-text-main)">
                      {formatMoney(itemTotal)}
                    </span>
                  </li>
                );
              })}
            </ul>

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
    </div>
  );
}
