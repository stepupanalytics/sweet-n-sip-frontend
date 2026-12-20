import { useTranslation } from "../../translations/en";
import {
  LuClock3,
  LuChevronRight,
  LuListOrdered,
  LuPackage,
  LuCheck,
  LuCookingPot,
  LuStore,
} from "react-icons/lu";
import { formatMoney } from "../../utils/slotHelper";
import { formatUkDateTime } from "../../types/order";

function getStatusBadgeConfig(status) {
  const s = String(status || "").toLowerCase();
  if (s === "cancelled") {
    return {
      style: "border-stone-400/40 bg-stone-200/90 text-stone-900",
      dot: "bg-stone-500",
      icon: null,
    };
  }
  if (s === "collected") {
    return {
      style: "border-emerald-600/30 bg-emerald-500/20 text-emerald-950",
      dot: "bg-emerald-600",
      icon: LuCheck,
    };
  }
  if (s === "ready") {
    return {
      style: "border-emerald-600/30 bg-emerald-500/20 text-emerald-950",
      dot: "bg-emerald-600",
      icon: LuStore,
    };
  }
  if (s === "preparing") {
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

export default function OrdersSidebar({ orders = [], selectedOrder, onSelectOrder }) {
  const { t } = useTranslation();

  return (
    <aside className="flex flex-col gap-3 rounded-2xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-3.5 sm:p-4 shadow-[0_14px_32px_rgba(20,26,68,0.07)] backdrop-blur-md lg:max-h-[calc(100vh-11rem)]">
      <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuListOrdered className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="m-0 text-sm font-bold tracking-tight text-(--color-text-main)">
                {t("trackOrder.activeOrdersTitle", { defaultValue: "Your Orders" })}
              </h3>
              <span className="inline-flex items-center justify-center rounded-full bg-(--color-highlight)/15 px-1.5 py-0.5 text-[0.65rem] font-bold tabular-nums text-(--color-highlight)">
                {orders.length}
              </span>
            </div>
            <p className="m-0 text-[0.68rem] font-medium text-(--color-text-main)/55">
              {t("trackOrder.last24Hours", { defaultValue: "Last 24 hours" })}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto pr-0.5 max-h-60 lg:max-h-[calc(100vh-16rem)] [scrollbar-width:thin]">
        {orders.map((order, idx) => {
          const isSelected = Boolean(selectedOrder && selectedOrder.id === order.id);
          const displayId = order.display_id ?? order.id ?? `Order ${idx + 1}`;
          const items = Array.isArray(order.items) ? order.items : [];
          const totalItemsCount = items.reduce((acc, it) => acc + (it.quantity || 1), 0);
          const itemsSummary = items
            .map(it => `${it.quantity}x ${it.title}`)
            .slice(0, 2)
            .join(", ");

          const badgeConfig = getStatusBadgeConfig(order.status);
          const StatusIcon = badgeConfig.icon;
          const placedLabel = formatUkDateTime(order.placed_at);

          return (
            <div
              key={order.id || idx}
              onClick={() => onSelectOrder(order)}
              role="button"
              tabIndex={0}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectOrder(order);
                }
              }}
              className={`group relative cursor-pointer rounded-xl p-3 text-left transition-all duration-150 border ${
                isSelected
                  ? "border-(--color-highlight) bg-(--color-component-background) shadow-2xs"
                  : "border-(--color-highlight)/12 bg-(--color-background) hover:border-(--color-highlight)/30 hover:bg-(--color-component-background)/25"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-bold tracking-tight text-(--color-text-main)">
                  #{displayId}
                </span>

                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[0.65rem] font-bold ${badgeConfig.style}`}
                >
                  {StatusIcon ? (
                    <StatusIcon className="h-3 w-3 shrink-0" />
                  ) : (
                    <span className="relative flex h-1.5 w-1.5">
                      <span
                        className={`relative inline-flex h-1.5 w-1.5 rounded-full ${badgeConfig.dot}`}
                      />
                    </span>
                  )}
                  <span className="truncate max-w-[100px]">{order.status_label || order.status}</span>
                </span>
              </div>

              {itemsSummary && (
                <div className="mt-1.5 flex items-center gap-1.5 text-[0.7rem] text-(--color-text-main)/75">
                  <LuPackage className="h-3 w-3 shrink-0 text-(--color-highlight)/75" />
                  <span className="truncate flex-1">{itemsSummary}</span>
                  {totalItemsCount > 2 && (
                    <span className="shrink-0 font-bold text-(--color-highlight)">
                      +{totalItemsCount - 2}
                    </span>
                  )}
                </div>
              )}

              <div className="mt-2 flex items-center justify-between border-t border-(--color-highlight)/10 pt-1.5 text-xs">
                <span className="inline-flex items-center gap-1 text-[0.68rem] text-(--color-text-main)/60">
                  <LuClock3 className="h-3 w-3" />
                  <span>{placedLabel}</span>
                </span>
                <div className="flex items-center gap-1">
                  <span className="font-mono font-bold tabular-nums text-(--color-text-main)">
                    {formatMoney(order.total)}
                  </span>
                  {!isSelected && (
                    <LuChevronRight className="h-3.5 w-3.5 text-(--color-text-main)/40 transition group-hover:translate-x-0.5 group-hover:text-(--color-highlight)" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
