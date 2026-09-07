import { useTranslation } from "react-i18next";
import {
  LuBike,
  LuStore,
  LuCalendarDays,
  LuClock3,
  LuCreditCard,
  LuSearch,
  LuChevronRight,
  LuListOrdered,
} from "react-icons/lu";
import { formatEUR } from "../../utils/slotHelper";

function getStatusBadgeStyle(status, canPay) {
  const s = (status || "").toLowerCase().replace(/_/g, "-");
  if (s === "accepted" || canPay) {
    return "border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
  }
  if (s === "rejected") {
    return "border border-red-500/30 bg-red-500/15 text-red-700 dark:text-red-300";
  }
  if (s === "cancelled") {
    return "border border-stone-500/30 bg-stone-500/15 text-stone-700 dark:text-stone-300";
  }
  if (s === "ready-for-pickup" || s === "delivered" || s === "picked-up") {
    return "border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300";
  }
  if (s === "out-for-delivery") {
    return "border border-sky-500/30 bg-sky-500/15 text-sky-800 dark:text-sky-300";
  }
  if (s === "ready-for-delivery" || s === "preparing") {
    return "border border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-300";
  }
  return "border border-(--color-highlight)/25 bg-(--color-highlight)/10 text-(--color-highlight)";
}

export default function OrdersSidebar({
  orders = [],
  selectedOrder,
  onSelectOrder,
  onSearchAnother,
}) {
  const { t } = useTranslation();

  return (
    <aside className="flex flex-col gap-4 rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-4 shadow-sm backdrop-blur-md sm:p-5 lg:sticky lg:top-24 lg:max-h-[calc(100vh-120px)]">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-(--color-highlight)/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuListOrdered className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight text-(--color-text-main) sm:text-base">
              {t("trackOrder.activeOrdersTitle", { defaultValue: "Your Orders" })}
            </h3>
            <p className="text-[0.7rem] text-(--color-text-main)/60">
              {orders.length} {orders.length === 1 ? "order" : "orders"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSearchAnother}
          title={t("trackOrder.actionTrackAnother", { defaultValue: "Search Another Order" })}
          className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-(--color-highlight)/20 bg-(--color-component-background)/40 px-2.5 py-1.5 text-xs font-semibold text-(--color-highlight) transition hover:bg-(--color-highlight) hover:text-(--color-background)"
        >
          <LuSearch className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">
            {t("trackOrder.actionTrackAnother", { defaultValue: "Search" })}
          </span>
        </button>
      </div>

      {/* Orders Scrollable List */}
      <div className="flex flex-col gap-2.5 overflow-y-auto pr-1">
        {orders.map((order, idx) => {
          const isSelected =
            selectedOrder &&
            ((selectedOrder.order_id && selectedOrder.order_id === order.order_id) ||
              (selectedOrder.id && selectedOrder.id === order.id) ||
              (selectedOrder.display_id && selectedOrder.display_id === order.display_id));

          const displayId = order.display_id || order.order_id || `Order ${idx + 1}`;
          const isDelivery = order.fulfillment_type === "delivery";
          const meaning = order.vite_status_meaning || {};
          const canPay =
            meaning.can_pay ||
            (order.operational_status === "created" && order.order_kind === "today") ||
            order.operational_status === "accepted";
          const items = Array.isArray(order.items) ? order.items : [];
          const itemsSummary = items
            .map(it => `${it.quantity}x ${it.title}`)
            .slice(0, 2)
            .join(", ");

          const badgeClass = isSelected
            ? "bg-(--color-highlight) text-(--color-background)"
            : getStatusBadgeStyle(order.operational_status || order.status, canPay);

          return (
            <div
              key={order.order_id || order.id || idx}
              onClick={() => onSelectOrder(order)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectOrder(order);
                }
              }}
              className={`group relative cursor-pointer rounded-2xl border p-3.5 text-left transition-all duration-200 sm:p-4 ${
                isSelected
                  ? "border-(--color-highlight) bg-(--color-highlight)/10 shadow-xs ring-1 ring-(--color-highlight)"
                  : "border-(--color-highlight)/12 bg-(--color-component-background)/20 hover:border-(--color-highlight)/30 hover:bg-(--color-component-background)/40"
              }`}
            >
              {/* Header Row: Reference & Status */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-sm font-bold text-(--color-highlight)">
                    #{displayId}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-(--color-component-background)/60 px-2 py-0.5 text-[0.65rem] font-semibold text-(--color-text-main)/80">
                    {isDelivery ? (
                      <LuBike className="h-3 w-3 text-(--color-highlight)" />
                    ) : (
                      <LuStore className="h-3 w-3 text-(--color-highlight)" />
                    )}
                    <span>
                      {isDelivery
                        ? t("checkout.delivery", { defaultValue: "Delivery" })
                        : t("checkout.pickup", { defaultValue: "Pickup" })}
                    </span>
                  </span>
                </div>

                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] font-bold ${badgeClass}`}
                >
                  <span className="relative flex h-1.5 w-1.5">
                    <span
                      className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                        isSelected ? "bg-white" : "bg-current"
                      }`}
                    />
                    <span
                      className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
                        isSelected ? "bg-white" : "bg-current"
                      }`}
                    />
                  </span>
                  <span className="truncate max-w-[90px]">
                    {meaning.label || order.operational_status?.replace(/-/g, " ") || "In Progress"}
                  </span>
                </span>
              </div>

              {/* Schedule row */}
              <div className="mt-2 flex items-center gap-1.5 text-xs text-(--color-text-main)/75">
                <LuCalendarDays className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                <span className="truncate">{order.requested_date || "Today"}</span>
                {order.requested_time && (
                  <>
                    <LuClock3 className="ml-1 h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                    <span>{order.requested_time}</span>
                  </>
                )}
              </div>

              {/* Items summary */}
              {itemsSummary && (
                <p className="m-0 mt-1 truncate text-[0.7rem] text-(--color-text-main)/60">
                  {itemsSummary}
                  {items.length > 2 && ` +${items.length - 2} more`}
                </p>
              )}

              {/* Bottom total & select prompt */}
              <div className="mt-2.5 flex items-center justify-between border-t border-(--color-highlight)/10 pt-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-bold text-(--color-text-main)">
                    {formatEUR(order.total)}
                  </span>
                  {canPay && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/20 px-1.5 py-0.2 text-[0.65rem] font-bold text-emerald-800 dark:text-emerald-300">
                      <LuCreditCard className="h-2.5 w-2.5" />
                      <span>{t("trackOrder.actionPayNow", { defaultValue: "Pay" })}</span>
                    </span>
                  )}
                </div>

                <div
                  className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                    isSelected
                      ? "text-(--color-highlight)"
                      : "text-(--color-text-main)/50 group-hover:text-(--color-highlight)"
                  }`}
                >
                  <span className="text-[0.7rem]">
                    {isSelected
                      ? t("trackOrder.liveBadge", { defaultValue: "Viewing" })
                      : t("trackOrder.viewTracking", { defaultValue: "View" })}
                  </span>
                  <LuChevronRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
