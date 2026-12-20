import { useTranslation } from "../../translations/en";
import {
  LuBike,
  LuStore,
  LuCalendarDays,
  LuClock3,
  LuChevronRight,
  LuCreditCard,
  LuSearch,
  LuUtensils,
  LuCheck,
  LuCookingPot,
  LuTruck,
  LuPackage,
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

export default function ActiveOrdersList({
  orders = [],
  onSelectOrder,
  onSearchAnother,
  onGoToMenu,
}) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--color-highlight)/12 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-(--color-text-main) sm:text-2xl">
              {t("trackOrder.activeOrdersTitle", { defaultValue: "Your Active Orders" })}
            </h2>
            <span className="inline-flex items-center justify-center rounded-full bg-(--color-highlight)/15 px-2.5 py-0.5 text-xs font-bold text-(--color-highlight)">
              {orders.length}
            </span>
          </div>
          <p className="mt-1 text-xs text-(--color-text-main)/75 sm:text-sm">
            {t("trackOrder.activeOrdersSubtitle", {
              count: orders.length,
              defaultValue: `You have ${orders.length} active orders in progress. Select an order to view live details.`,
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={onSearchAnother}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-(--color-highlight)/20 bg-(--color-component-background)/60 px-3.5 py-1.5 text-xs font-bold text-(--color-highlight) shadow-2xs transition duration-200 hover:bg-(--color-highlight) hover:text-(--color-background) active:scale-[0.98] sm:text-sm"
        >
          <LuSearch className="h-3.5 w-3.5" />
          <span>{t("trackOrder.actionTrackAnother", { defaultValue: "Search Another" })}</span>
        </button>
      </div>

      {/* Orders List Cards */}
      <div className="space-y-4">
        {orders.map((order, index) => {
          const displayId = order.display_id || order.order_id || `Order ${index + 1}`;
          const isDelivery = order.fulfillment_type === "delivery";
          const meaning = order.vite_status_meaning || {};
          const canPay =
            meaning.can_pay ||
            (order.operational_status === "created" && order.order_kind === "today") ||
            order.operational_status === "accepted";
          const items = Array.isArray(order.items) ? order.items : [];
          const itemsSummary = items
            .map(it => `${it.quantity}x ${it.title}`)
            .slice(0, 3)
            .join(", ");
          const moreCount = items.length > 3 ? items.length - 3 : 0;
          const badgeConfig = getStatusBadgeConfig(
            order.operational_status || order.status,
            canPay
          );
          const StatusIcon = badgeConfig.icon;

          return (
            <div
              key={order.order_id || order.id || index}
              onClick={() => onSelectOrder(order)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectOrder(order);
                }
              }}
              className="group relative cursor-pointer rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-5 shadow-[0_12px_28px_rgba(20,26,68,0.06)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-(--color-highlight)/35 hover:bg-(--color-component-background)/30 hover:shadow-[0_16px_36px_rgba(20,26,68,0.12)] sm:p-6"
            >
              {/* Top Row: Ref, Fulfillment & Status Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--color-highlight)/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-(--color-text-main)">
                    #{displayId}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-(--color-component-background)/60 px-2.5 py-0.5 text-xs font-bold text-(--color-text-main)/85 border border-(--color-highlight)/15">
                    {isDelivery ? (
                      <>
                        <LuBike className="h-3 w-3 text-(--color-highlight)" />
                        <span>{t("checkout.delivery", { defaultValue: "Delivery" })}</span>
                      </>
                    ) : (
                      <>
                        <LuStore className="h-3 w-3 text-(--color-highlight)" />
                        <span>{t("checkout.pickup", { defaultValue: "Pickup" })}</span>
                      </>
                    )}
                  </span>
                </div>

                {/* Status Pill */}
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold shadow-2xs ${badgeConfig.style}`}
                >
                  {StatusIcon ? (
                    <StatusIcon className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <span className="relative flex h-2 w-2">
                      <span
                        className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${badgeConfig.dot}`}
                      />
                      <span
                        className={`relative inline-flex h-2 w-2 rounded-full ${badgeConfig.dot}`}
                      />
                    </span>
                  )}
                  <span>
                    {meaning.label || order.operational_status?.replace(/-/g, " ") || "In Progress"}
                  </span>
                </span>
              </div>

              {/* Middle Row: Schedule / Location & Items */}
              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                    {t("trackOrder.estimatedReady", { defaultValue: "Requested For" })}
                  </span>
                  <p className="m-0 mt-0.5 flex items-center gap-1.5 text-xs font-medium text-(--color-text-main) sm:text-sm">
                    <LuCalendarDays className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                    <span>{order.requested_date || "Today"}</span>
                    {order.requested_time && (
                      <>
                        <LuClock3 className="ml-1 h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                        <span>{order.requested_time}</span>
                      </>
                    )}
                  </p>
                  {order.location?.name && (
                    <p className="m-0 mt-1 flex items-center gap-1 text-xs text-(--color-text-main)/70">
                      <LuStore className="h-3 w-3 text-(--color-highlight)" />
                      <span>{order.location.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <span className="text-[0.7rem] font-semibold uppercase tracking-wider text-(--color-text-main)/60">
                    {t("paymentStep.itemsSummary", { defaultValue: "Items" })} ({items.length})
                  </span>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-(--color-text-main)/85">
                    <LuPackage className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)" />
                    <p className="m-0 truncate font-medium">
                      {itemsSummary}
                      {moreCount > 0 && ` +${moreCount} more`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Row: Total & Action Link */}
              <div className="mt-4 flex items-center justify-between border-t border-(--color-highlight)/10 pt-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-(--color-text-main)/60">
                    {t("paymentStep.total", { defaultValue: "Total" })}:
                  </span>
                  <span className="font-mono text-base font-bold text-(--color-text-main)">
                    {formatMoney(order.total)}
                  </span>
                  {canPay && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-600/30 px-2.5 py-0.5 text-[0.7rem] font-bold text-amber-950">
                      <LuCreditCard className="h-3 w-3" />
                      <span>{t("trackOrder.actionPayNow", { defaultValue: "Ready to Pay" })}</span>
                    </span>
                  )}
                </div>

                <div className="inline-flex items-center gap-1 text-xs font-bold text-(--color-highlight) transition group-hover:translate-x-1 sm:text-sm">
                  <span>{t("trackOrder.viewTracking", { defaultValue: "Track Order" })}</span>
                  <LuChevronRight className="h-4 w-4" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
        <button
          type="button"
          onClick={onSearchAnother}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40 active:scale-[0.99] sm:w-auto"
        >
          <LuSearch className="h-4 w-4" />
          <span>
            {t("trackOrder.actionTrackAnother", { defaultValue: "Search Another Order" })}
          </span>
        </button>

        {onGoToMenu && (
          <button
            type="button"
            onClick={onGoToMenu}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40 active:scale-[0.99] sm:w-auto"
          >
            <LuUtensils className="h-4 w-4" />
            <span>{t("trackOrder.browseMenu", { defaultValue: "Browse Menu" })}</span>
          </button>
        )}
      </div>
    </div>
  );
}
