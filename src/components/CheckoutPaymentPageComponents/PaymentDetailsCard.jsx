import { useTranslation } from "../../translations/en";
import { LuStore, LuUser, LuPhone, LuMail, LuCar, LuPencil } from "react-icons/lu";
import { formatMoney } from "../../utils/slotHelper";
import { Restaurant_Name } from "../../utils/constants";
import { groupCartLinesWithAddons } from "../../utils/cartLine";

/**
 * The lines to show, each with its add-ons under it: from Medusa's cart, where each add-on is a
 * line of its own, or else from the bag saved at checkout.
 */
function getItems(cart, fallbackItems) {
  if (Array.isArray(cart?.items) && cart.items.length > 0) {
    return groupCartLinesWithAddons(cart.items);
  }
  return (Array.isArray(fallbackItems) ? fallbackItems : []).map(item => ({
    id: item.line_key,
    title: item.title,
    variant_title: null,
    quantity: Number(item.quantity) || 1,
    total: (Number(item.unit_price) || 0) * (Number(item.quantity) || 1),
    addons: (item.addons || []).map(addon => ({ title: addon.title, quantity: item.quantity })),
  }));
}

export default function PaymentDetailsCard({ cart, checkoutSession, onEditDetails }) {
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
      <div className="rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-5 sm:p-6 shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md">
        {/* Card Header */}
        <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-3.5">
          <h2 className="m-0 text-base font-bold tracking-tight text-(--color-text-main)">
            {t("paymentStep.summaryTitle", { defaultValue: "Order & Customer Details" })}
          </h2>
          {onEditDetails && (
            <button
              type="button"
              onClick={onEditDetails}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-(--color-highlight) transition hover:bg-(--color-highlight)/8"
            >
              <LuPencil className="h-3.5 w-3.5" />
              <span>{t("paymentStep.editDetails", { defaultValue: "Edit" })}</span>
            </button>
          )}
        </div>

        {/* Collection & Vehicle Highlight Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-(--color-highlight)/12 bg-(--color-component-background)/35 p-3.5">
          <div className="min-w-0">
            <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-(--color-text-main)/55">
              {t("paymentStep.fulfillmentType", { defaultValue: "Pickup" })}
            </span>
            <p className="m-0 mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-(--color-text-main)">
              <LuStore className="h-4 w-4 shrink-0 text-(--color-highlight)" />
              <span className="truncate">{Restaurant_Name}</span>
            </p>
          </div>

          {vehicleNumber && (
            <div className="shrink-0">
              <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-(--color-text-main)/55">
                {t("checkout.vehicleNumber", { defaultValue: "Vehicle" })}
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1.5 rounded-lg border border-(--color-highlight)/25 bg-(--color-background) px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider text-(--color-highlight) shadow-2xs">
                <LuCar className="h-3.5 w-3.5 shrink-0" />
                <span>{vehicleNumber}</span>
              </span>
            </div>
          )}
        </div>

        {/* Customer Details List */}
        {(customerName || customerPhone || customerEmail) && (
          <div className="mt-4 rounded-2xl border border-(--color-highlight)/10 bg-(--color-background) p-3.5 space-y-2.5">
            <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-(--color-text-main)/55">
              {t("paymentStep.contactDetails", { defaultValue: "Customer Details" })}
            </span>

            {customerName && (
              <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-(--color-highlight)/8 text-(--color-highlight)">
                  <LuUser className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[0.65rem] font-semibold uppercase tracking-wide text-(--color-text-main)/50">
                    {t("checkout.fullName", { defaultValue: "Name" })}
                  </span>
                  <span className="block truncate font-semibold text-(--color-text-main)">
                    {customerName}
                  </span>
                </div>
              </div>
            )}

            {customerPhone && (
              <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-(--color-highlight)/8 text-(--color-highlight)">
                  <LuPhone className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[0.65rem] font-semibold uppercase tracking-wide text-(--color-text-main)/50">
                    {t("checkout.phone", { defaultValue: "Phone" })}
                  </span>
                  <span className="block truncate font-medium text-(--color-text-main)">
                    {customerPhone}
                  </span>
                </div>
              </div>
            )}

            {customerEmail && (
              <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-(--color-highlight)/8 text-(--color-highlight)">
                  <LuMail className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-[0.65rem] font-semibold uppercase tracking-wide text-(--color-text-main)/50">
                    {t("checkout.email", { defaultValue: "Email" })}
                  </span>
                  <span className="block break-all text-xs sm:text-sm font-medium text-(--color-text-main)/85">
                    {customerEmail}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Order Items */}
        {items.length > 0 && (
          <div className="mt-4 pt-4 border-t border-(--color-highlight)/12">
            <div className="flex items-center justify-between">
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-(--color-text-main)/60">
                {t("paymentStep.itemsSummary", { defaultValue: "Items in your bag" })}
              </span>
              <span className="text-xs font-medium text-(--color-text-main)/60">
                {items.reduce((acc, it) => acc + (Number(it.quantity) || 1), 0)} total
              </span>
            </div>

            <ul className="m-0 mt-2.5 max-h-52 list-none space-y-2 overflow-y-auto p-0 pr-1 [scrollbar-width:thin]">
              {items.map((item, idx) => {
                const qty = item.quantity;
                const itemTotal = item.total;
                const label = item.variant_title
                  ? `${item.title} (${item.variant_title})`
                  : item.title;

                return (
                  <li
                    key={item.id || item.variant_id || idx}
                    className="flex items-start justify-between gap-3 rounded-xl bg-(--color-component-background)/25 px-3 py-2 text-xs sm:text-sm"
                  >
                    <span className="min-w-0 flex-1 wrap-break-word text-(--color-text-main)">
                      <strong className="font-bold text-(--color-highlight)">{qty}x</strong>{" "}
                      <span className="font-medium">{label}</span>
                      {item.addons.length > 0 && (
                        <span className="block text-xs font-medium text-(--color-text-main)/55">
                          {item.addons
                            .map(addon =>
                              addon.quantity !== qty
                                ? `+\u00a0${addon.title} ×${addon.quantity}`
                                : `+\u00a0${addon.title}`
                            )
                            .join(" · ")}
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 font-mono text-xs sm:text-sm font-semibold tabular-nums text-(--color-text-main)">
                      {formatMoney(itemTotal)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* Total Row */}
            <div className="mt-4 flex items-center justify-between border-t border-(--color-highlight)/12 pt-3.5">
              <div>
                <span className="block text-sm font-bold text-(--color-text-main)">
                  {t("paymentStep.total", { defaultValue: "Total to Pay" })}
                </span>
                <span className="block text-[0.7rem] text-(--color-text-main)/55">
                  {t("checkout.vatIncluded", { defaultValue: "VAT included · Free pickup" })}
                </span>
              </div>
              <span className="font-mono text-xl font-bold tabular-nums text-(--color-highlight)">
                {formatMoney(totalAmount)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
