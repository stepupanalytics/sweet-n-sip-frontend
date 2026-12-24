import { useState } from "react";
import { useTranslation } from "../../translations/en";
import { LuClock3, LuUser, LuMail, LuCopy, LuCheck, LuStore } from "react-icons/lu";
import { formatMoney } from "../../utils/slotHelper";
import { formatUkDateTime, getAddonLabels, getItemTotalWithAddons } from "../../types/order";

export default function OrderDetailsSummary({ order }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const displayId = order.display_id ?? order.id ?? "";
  const placedAtLabel = formatUkDateTime(order.placed_at);
  const items = Array.isArray(order.items) ? order.items : [];
  const totalAmount = order.total ?? 0;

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
    <div className="rounded-2xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-4 sm:p-5 shadow-[0_14px_32px_rgba(20,26,68,0.07)] backdrop-blur-md">
      {/* Compact Metadata Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 border-b border-(--color-highlight)/12 pb-3.5">
        <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 px-3 py-2">
          <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-(--color-text-main)/55">
            {t("paymentStep.orderReference", { defaultValue: "Order #" })}
          </span>
          <div className="mt-0.5 flex items-center justify-between gap-1.5">
            <span className="font-mono text-sm sm:text-base font-bold text-(--color-highlight)">
              #{displayId}
            </span>
            <button
              type="button"
              onClick={handleCopyRef}
              title={t("trackOrder.copyOrderRef", { defaultValue: "Copy order number" })}
              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md border border-(--color-highlight)/15 bg-(--color-background) text-(--color-highlight) transition hover:bg-(--color-highlight) hover:text-(--color-background)"
            >
              {copied ? (
                <LuCheck className="h-3 w-3 text-emerald-600" />
              ) : (
                <LuCopy className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 px-3 py-2">
          <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-(--color-text-main)/55">
            {t("trackOrder.placedAtLabel", { defaultValue: "Placed (UK)" })}
          </span>
          <p className="m-0 mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-(--color-text-main)">
            <LuClock3 className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
            <span className="truncate">{placedAtLabel || "—"}</span>
          </p>
        </div>

        <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 px-3 py-2">
          <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-(--color-text-main)/55">
            {t("trackOrder.collectionBadge", { defaultValue: "Fulfillment" })}
          </span>
          <p className="m-0 mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-(--color-text-main)">
            <LuStore className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
            <span className="truncate">Pickup</span>
          </p>
        </div>

        <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 px-3 py-2">
          <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-(--color-text-main)/55">
            {t("paymentStep.contactDetails", { defaultValue: "Customer" })}
          </span>
          <div className="mt-0.5 min-w-0">
            {order.name && (
              <p className="m-0 flex items-center gap-1 truncate text-xs sm:text-sm font-semibold text-(--color-text-main)">
                <LuUser className="h-3 w-3 shrink-0 text-(--color-highlight)" />
                <span className="truncate">{order.name}</span>
              </p>
            )}
            {order.email && (
              <p className="m-0 flex items-center gap-1 truncate text-[0.7rem] text-(--color-text-main)/70">
                <LuMail className="h-3 w-3 shrink-0 text-(--color-highlight)/70" />
                <span className="truncate">{order.email}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Items Breakdown */}
      {items.length > 0 && (
        <div className="pt-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[0.68rem] font-bold uppercase tracking-wider text-(--color-text-main)/60">
              {t("paymentStep.itemsSummary", { defaultValue: "Order Items" })}
            </span>
            <span className="text-[0.7rem] font-medium text-(--color-text-main)/55">
              {items.reduce((acc, it) => acc + (Number(it.quantity) || 1), 0)} total
            </span>
          </div>

          <ul className="m-0 mt-2 max-h-44 list-none space-y-1.5 overflow-y-auto p-0 pr-1 [scrollbar-width:thin]">
            {items.map((item, idx) => {
              const lineTotal = getItemTotalWithAddons(item);
              const addonLabels = getAddonLabels(item);
              return (
                <li
                  key={`${item.title}-${item.variant_title ?? "default"}-${idx}`}
                  className="flex items-center justify-between rounded-xl bg-(--color-component-background)/22 px-3 py-2 text-xs sm:text-sm"
                >
                  <span className="min-w-0 pr-3 truncate">
                    <strong className="font-bold text-(--color-highlight)">{item.quantity}x</strong>{" "}
                    <span className="font-medium text-(--color-text-main)">{item.title}</span>
                    {item.variant_title && (
                      <span className="text-(--color-text-main)/60"> · {item.variant_title}</span>
                    )}
                    {addonLabels.length > 0 && (
                      <span className="block truncate text-xs text-(--color-text-main)/55">
                        {addonLabels.join(" · ")}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 font-mono text-xs sm:text-sm font-semibold tabular-nums text-(--color-text-main)">
                    {formatMoney(lineTotal)}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 flex items-center justify-between border-t border-(--color-highlight)/12 pt-3">
            <div>
              <span className="text-sm font-bold text-(--color-text-main)">
                {t("paymentStep.total", { defaultValue: "Total Paid" })}
              </span>
              <span className="ml-2 text-[0.7rem] text-(--color-text-main)/55">
                {t("checkout.vatIncluded", { defaultValue: "VAT included" })}
              </span>
            </div>
            <span className="font-mono text-lg sm:text-xl font-bold tabular-nums text-(--color-highlight)">
              {formatMoney(totalAmount)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
