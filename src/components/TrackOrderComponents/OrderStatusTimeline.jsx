import { useTranslation } from "../../translations/en";
import { Link } from "react-router-dom";
import {
  LuCheck,
  LuCookingPot,
  LuStore,
  LuPackageCheck,
  LuBan,
  LuSparkles,
  LuUtensils,
} from "react-icons/lu";

export default function OrderStatusTimeline({ order }) {
  const { t } = useTranslation();

  if (!order) return null;

  const status = String(order.status || "placed").toLowerCase();
  const statusLabel = order.status_label || status;

  if (status === "cancelled") {
    return (
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-500/25 bg-stone-500/10 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-stone-500/20 text-stone-700">
            <LuBan className="h-6 w-6" />
          </div>
          <div>
            <h2 className="m-0 text-base sm:text-lg font-bold text-stone-900">{statusLabel}</h2>
            <p className="m-0 mt-0.5 text-xs sm:text-sm text-stone-700">
              {t("trackOrder.cancelledDesc", {
                defaultValue:
                  "This order was cancelled. Your refund should reach your account within 5 to 10 business days of being issued. Please contact the shop with your order number if you have any questions.",
              })}
            </p>
          </div>
        </div>
        <Link
          to="/menu"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-(--color-highlight) px-4 py-2 text-xs font-bold text-(--color-background) shadow-xs transition hover:opacity-95"
        >
          <LuUtensils className="h-3.5 w-3.5" />
          <span>{t("trackOrder.browseMenu", { defaultValue: "Browse Menu" })}</span>
        </Link>
      </div>
    );
  }

  let activeStage = 1;
  if (status === "preparing") {
    activeStage = 2;
  } else if (status === "ready") {
    activeStage = 3;
  } else if (status === "collected") {
    activeStage = 4;
  }

  const steps = [
    {
      key: "placed",
      label: t("trackOrder.stepPlaced", { defaultValue: "Order received" }),
      icon: LuCheck,
    },
    {
      key: "preparing",
      label: t("trackOrder.stepPreparing", { defaultValue: "Being prepared" }),
      icon: LuCookingPot,
    },
    {
      key: "ready",
      label: t("trackOrder.stepReadyPickup", { defaultValue: "Ready to collect" }),
      icon: LuStore,
    },
    {
      key: "collected",
      label: t("trackOrder.stepPickedUp", { defaultValue: "Collected" }),
      icon: LuPackageCheck,
    },
  ];

  return (
    <div className="rounded-2xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-4 sm:p-5 shadow-[0_14px_32px_rgba(20,26,68,0.07)] backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-(--color-highlight)/10">
        <div className="flex items-center gap-2.5">
          {status !== "collected" && (
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          )}
          <h2 className="m-0 text-base sm:text-lg font-bold tracking-tight text-(--color-text-main)">
            {statusLabel}
          </h2>
        </div>

        {status === "ready" && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-950">
            <LuStore className="h-3.5 w-3.5 text-emerald-700" />
            <span>
              {t("trackOrder.readyPickupTitle", { defaultValue: "Head to the window to collect" })}
            </span>
          </span>
        )}
        {status === "collected" && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-950">
            <LuSparkles className="h-3.5 w-3.5 text-emerald-700" />
            <span>{t("trackOrder.pickedUpTitle", { defaultValue: "Enjoy your order!" })}</span>
          </span>
        )}
      </div>

      {/* Compact Horizontal Stepper */}
      <div className="mt-4 pb-1">
        <div className="flex w-full">
          {steps.map((step, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum < activeStage;
            const isCurrent = stepNum === activeStage;
            const StepIcon = step.icon;

            return (
              <div key={step.key} className="relative flex flex-1 flex-col items-center">
                {idx < steps.length - 1 && (
                  <div className="absolute left-1/2 top-4.5 sm:top-5 -translate-y-1/2 w-full h-1 bg-(--color-highlight)/15 z-0">
                    <div
                      className={`h-full transition-all duration-500 ease-out ${
                        isCompleted ? "w-full bg-(--color-highlight)" : "w-0"
                      }`}
                    />
                  </div>
                )}

                <div className="relative z-10 flex items-center justify-center">
                  <div
                    className={`flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl transition-all duration-300 ${
                      isCurrent
                        ? "bg-(--color-highlight) text-(--color-background) shadow-[0_6px_18px_rgba(20,26,68,0.28)] ring-4 ring-(--color-highlight)/18"
                        : isCompleted
                          ? "bg-(--color-highlight) text-(--color-background)"
                          : "border-2 border-(--color-highlight)/20 bg-(--color-background) text-(--color-text-main)/40"
                    }`}
                  >
                    {isCompleted ? (
                      <LuCheck className="h-4 w-4 stroke-[2.5]" />
                    ) : (
                      <StepIcon className="h-4 w-4" />
                    )}
                  </div>
                </div>

                <span
                  className={`mt-2 text-center px-1 text-[0.68rem] sm:text-xs font-bold leading-tight ${
                    isCurrent
                      ? "text-(--color-highlight)"
                      : isCompleted
                        ? "text-(--color-text-main)"
                        : "text-(--color-text-main)/40"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
