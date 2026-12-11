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
  LuPackage,
  LuCheck,
  LuCookingPot,
  LuTruck,
} from "react-icons/lu";
import { formatMoney } from "../../utils/slotHelper";

function getStatusBadgeConfig(status, canPay) {
  const s = (status || "").toLowerCase().replace(/_/g, "-");
  if (s === "accepted" || canPay) {
    return {
      style: "border-emerald-600/30 bg-emerald-500/20 text-emerald-950",
      dot: "bg-emerald-600",
      icon: LuCheck,
    };
  }
  if (s === "rejected") {
    return {
      style: "border-rose-600/30 bg-rose-500/20 text-rose-950",
      dot: "bg-rose-600",
      icon: null,
    };
  }
  if (s === "cancelled") {
    return {
      style: "border-stone-400/40 bg-stone-200/90 text-stone-900",
      dot: "bg-stone-500",
      icon: null,
    };
  }
  if (s === "ready-for-pickup" || s === "delivered" || s === "picked-up") {
    return {
      style: "border-emerald-600/30 bg-emerald-500/20 text-emerald-950",
      dot: "bg-emerald-600",
      icon: LuCheck,
    };
  }
  if (s === "out-for-delivery") {
    return {
      style: "border-sky-600/30 bg-sky-500/20 text-sky-950",
      dot: "bg-sky-600",
      icon: LuTruck,
    };
  }
  if (s === "ready-for-delivery" || s === "preparing") {
    return {
      style: "border-amber-600/30 bg-amber-500/20 text-amber-950",
      dot: "bg-amber-600",
      icon: LuCookingPot,
    };
  }
  return {
    style: "border-(--color-highlight)/30 bg-(--color-highlight)/15 text-(--color-highlight)",
    dot: "bg-(--color-highlight)",
    icon: null,
  };
}

export default function OrdersSidebar({
  orders = [],
  selectedOrder,
  onSelectOrder,
  onSearchAnother,
}) {
  const { t } = useTranslation();

  return (
    <aside className="flex flex-col gap-4 rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-4 sm:p-5 shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md lg:sticky lg:top-24 lg:max-h-[calc(100vh-120px)]">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-(--color-highlight)/10 text-(--color-highlight) shadow-xs">
            <LuListOrdered className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold tracking-tight text-(--color-text-main)">
                {t("trackOrder.activeOrdersTitle", { defaultValue: "Your Orders" })}
              </h3>
              <span className="inline-flex items-center justify-center rounded-full bg-(--color-highlight)/15 px-2 py-0.5 text-[0.65rem] font-bold text-(--color-highlight)">
                {orders.length}
              </span>
            </div>
            <p className="text-[0.7rem] font-medium text-(--color-text-main)/60">
              {orders.length === 1
                ? t("trackOrder.singleOrderNotice", { defaultValue: "1 order in progress" })
                : t("trackOrder.multipleOrdersNotice", {
                    defaultValue: `${orders.length} orders in progress`,
                  })}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onSearchAnother}
          title={t("trackOrder.actionTrackAnother", { defaultValue: "Search Another Order" })}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-(--color-highlight)/20 bg-(--color-component-background)/60 px-3 py-1.5 text-xs font-bold text-(--color-highlight) shadow-2xs transition duration-200 hover:bg-(--color-highlight) hover:text-(--color-background) hover:shadow-xs active:scale-[0.98]"
        >
          <LuSearch className="h-3.5 w-3.5" />
          <span>{t("trackOrder.actionTrackAnother", { defaultValue: "Search" })}</span>
        </button>
      </div>

      {/* Orders Scrollable List */}
      <div className="flex flex-col gap-3 overflow-y-auto pr-1 max-h-[60vh] sm:max-h-[65vh]">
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
          const totalItemsCount = items.reduce((acc, it) => acc + (it.quantity || 1), 0);
          const itemsSummary = items
            .map(it => `${it.quantity}x ${it.title}`)
            .slice(0, 2)
            .join(", ");

          const badgeConfig = getStatusBadgeConfig(
            order.operational_status || order.status,
            canPay
          );
          const StatusIcon = badgeConfig.icon;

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
              className={`group relative cursor-pointer rounded-2xl p-4 text-left transition-all duration-200 border ${
                isSelected
                  ? "border-(--color-highlight) bg-(--color-component-background) shadow-sm"
                  : "border-(--color-highlight)/15 bg-(--color-background) hover:border-(--color-highlight)/35 hover:bg-(--color-component-background)/30"
              }`}
            >
              {/* Header Row: Reference & Status */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold tracking-tight text-(--color-text-main)">
                    #{displayId}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-(--color-background) px-2.5 py-0.5 text-[0.65rem] font-bold text-(--color-text-main)/85 border border-(--color-highlight)/15">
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

                {/* Status Pill Badge */}
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.65rem] font-bold shadow-2xs ${badgeConfig.style}`}
                >
                  {StatusIcon ? (
                    <StatusIcon className="h-3 w-3 shrink-0" />
                  ) : (
                    <span className="relative flex h-1.5 w-1.5">
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${badgeConfig.dot}`}
                      />
                      <span
                        className={`relative inline-flex h-1.5 w-1.5 rounded-full ${badgeConfig.dot}`}
                      />
                    </span>
                  )}
                  <span className="truncate max-w-[95px]">
                    {meaning.label || order.operational_status?.replace(/-/g, " ") || "In Progress"}
                  </span>
                </span>
              </div>

              {/* Schedule Info */}
              <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-(--color-text-main)/80">
                <span className="inline-flex items-center gap-1.5">
                  <LuCalendarDays className="h-3.5 w-3.5 text-(--color-highlight)" />
                  <span>{order.requested_date || "Today"}</span>
                </span>
                {order.requested_time && (
                  <>
                    <span className="text-(--color-text-main)/30">•</span>
                    <span className="inline-flex items-center gap-1.5">
                      <LuClock3 className="h-3.5 w-3.5 text-(--color-highlight)" />
                      <span>{order.requested_time}</span>
                    </span>
                  </>
                )}
              </div>

              {/* Items summary */}
              {itemsSummary && (
                <div className="mt-2 flex items-center gap-2 rounded-xl bg-(--color-background)/80 px-2.5 py-1.5 text-[0.7rem] text-(--color-text-main)/85 border border-(--color-highlight)/10">
                  <LuPackage className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                  <span className="truncate flex-1 font-medium">{itemsSummary}</span>
                  {totalItemsCount > 2 && (
                    <span className="shrink-0 rounded-md bg-(--color-highlight)/15 px-1.5 py-0.5 text-[0.65rem] font-bold text-(--color-highlight)">
                      +{totalItemsCount - 2}
                    </span>
                  )}
                </div>
              )}

              {/* Bottom total & action */}
              <div className="mt-3 flex items-center justify-between border-t border-(--color-highlight)/10 pt-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-(--color-text-main)">
                    {formatMoney(order.total)}
                  </span>
                  {canPay && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-600/30 px-2 py-0.5 text-[0.65rem] font-bold text-amber-950">
                      <LuCreditCard className="h-2.5 w-2.5" />
                      <span>{t("trackOrder.actionPayNow", { defaultValue: "Pay" })}</span>
                    </span>
                  )}
                </div>

                {/* Selected vs Non-Selected Action Badge */}
                {isSelected ? (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-(--color-highlight) px-3 py-1 text-xs font-bold text-(--color-background) shadow-2xs">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                    </span>
                    <span>{t("trackOrder.liveBadge", { defaultValue: "Viewing" })}</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 text-xs font-bold text-(--color-text-main)/60 transition group-hover:text-(--color-highlight) group-hover:translate-x-0.5">
                    <span>{t("trackOrder.viewTracking", { defaultValue: "Track" })}</span>
                    <LuChevronRight className="h-3.5 w-3.5" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
