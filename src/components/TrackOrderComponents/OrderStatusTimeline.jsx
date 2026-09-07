import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  LuCheck,
  LuClock3,
  LuCookingPot,
  LuStore,
  LuBike,
  LuCircleAlert,
  LuCreditCard,
  LuPackageCheck,
  LuCircleX,
  LuBan,
} from "react-icons/lu";

export default function OrderStatusTimeline({ order }) {
  const { t } = useTranslation();

  if (!order) return null;

  const operationalStatus = order.operational_status || "created";
  const fulfillmentType = order.fulfillment_type || "delivery";
  const isDelivery = fulfillmentType === "delivery";
  const meaning = order.vite_status_meaning || {};
  const canPay =
    meaning.can_pay ||
    (operationalStatus === "created" && order.order_kind === "today") ||
    operationalStatus === "accepted";
  const orderId = order.order_id || order.id || "";

  // Special Non-linear Statuses
  if (operationalStatus === "rejected") {
    return (
      <div className="rounded-3xl border border-red-500/25 bg-red-500/10 p-6 text-center text-red-900 shadow-sm sm:p-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/20 text-red-600">
          <LuCircleX className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-red-800">
          {meaning.label || t("trackOrder.statusRejected", { defaultValue: "Order Declined" })}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-red-700">
          {meaning.description ||
            t("trackOrder.rejectedDesc", {
              defaultValue:
                "We apologize, but this scheduled order request was declined by the restaurant.",
            })}
        </p>
      </div>
    );
  }

  if (operationalStatus === "cancelled") {
    return (
      <div className="rounded-3xl border border-stone-500/25 bg-stone-500/10 p-6 text-center text-stone-900 shadow-sm sm:p-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-stone-500/20 text-stone-600">
          <LuBan className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-stone-800">
          {meaning.label || t("trackOrder.statusCancelled", { defaultValue: "Order Cancelled" })}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-stone-700">
          {meaning.description ||
            t("trackOrder.cancelledDesc", {
              defaultValue: "This order has been cancelled.",
            })}
        </p>
      </div>
    );
  }

  if (
    meaning.key === "awaiting_acceptance" ||
    (operationalStatus === "created" && order.order_kind === "scheduled")
  ) {
    return (
      <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 text-center text-amber-900 shadow-sm sm:p-8">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/20 text-amber-600">
          <LuClock3 className="h-8 w-8 animate-pulse" />
        </div>
        <h3 className="text-xl font-bold text-amber-900">
          {meaning.label ||
            t("trackOrder.awaitingTitle", { defaultValue: "Waiting for Restaurant Acceptance" })}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-amber-800">
          {meaning.description ||
            t("trackOrder.awaitingDesc", {
              defaultValue: `Your scheduled order request for ${order.requested_date} at ${order.requested_time} is awaiting restaurant confirmation.`,
            })}
        </p>
      </div>
    );
  }

  // Calculate Progress Stage (1 to 4)
  // Stage 1: Placed / Waiting for payment
  // Stage 2: Preparing in Kitchen
  // Stage 3: Ready for pickup / Out for delivery
  // Stage 4: Picked up / Delivered
  let activeStage = 1;
  if (["preparing"].includes(operationalStatus)) {
    activeStage = 2;
  } else if (
    [
      "ready-for-delivery",
      "ready_for_delivery",
      "out-for-delivery",
      "out_for_delivery",
      "ready-for-pickup",
      "ready_for_pickup",
    ].includes(operationalStatus)
  ) {
    activeStage = 3;
  } else if (["delivered", "picked-up", "picked_up", "completed"].includes(operationalStatus)) {
    activeStage = 4;
  } else if (["placed", "created", "accepted"].includes(operationalStatus)) {
    activeStage = 1;
  }

  const steps = isDelivery
    ? [
        {
          key: "placed",
          label: t("trackOrder.stepPlaced", { defaultValue: "Order Placed" }),
          icon: LuCheck,
        },
        {
          key: "preparing",
          label: t("trackOrder.stepPreparing", { defaultValue: "Kitchen Preparing" }),
          icon: LuCookingPot,
        },
        {
          key: "out",
          label: t("trackOrder.stepOutDelivery", { defaultValue: "Out for Delivery" }),
          icon: LuBike,
        },
        {
          key: "delivered",
          label: t("trackOrder.stepDelivered", { defaultValue: "Delivered" }),
          icon: LuPackageCheck,
        },
      ]
    : [
        {
          key: "placed",
          label: t("trackOrder.stepPlaced", { defaultValue: "Order Placed" }),
          icon: LuCheck,
        },
        {
          key: "preparing",
          label: t("trackOrder.stepPreparing", { defaultValue: "Kitchen Preparing" }),
          icon: LuCookingPot,
        },
        {
          key: "ready",
          label: t("trackOrder.stepReadyPickup", { defaultValue: "Ready for Pickup" }),
          icon: LuStore,
        },
        {
          key: "picked_up",
          label: t("trackOrder.stepPickedUp", { defaultValue: "Picked Up" }),
          icon: LuPackageCheck,
        },
      ];

  return (
    <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-6 shadow-[0_16px_36px_rgba(87,16,32,0.08)] backdrop-blur-md sm:p-8">
      {/* Live Status Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--color-highlight)/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {t("trackOrder.liveBadge", { defaultValue: "Live Status" })}
            </span>
          </div>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-(--color-text-main) sm:text-2xl">
            {meaning.label || operationalStatus}
          </h2>
        </div>

        {canPay && (
          <Link
            to={`/checkout/pay?order_id=${encodeURIComponent(orderId)}`}
            className="inline-flex items-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-2.5 text-xs font-bold text-(--color-background) shadow-md transition hover:-translate-y-0.5 sm:text-sm"
          >
            <LuCreditCard className="h-4 w-4" />
            <span>{t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })}</span>
          </Link>
        )}
      </div>

      {/* Description Notice */}
      {meaning.description && (
        <p className="mt-4 text-xs leading-relaxed text-(--color-text-main)/80 sm:text-sm">
          {meaning.description}
        </p>
      )}

      {/* Progress Stepper Bar */}
      <div className="mt-8">
        <div className="relative flex items-center justify-between">
          {/* Connecting Line Background */}
          <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-(--color-highlight)/15" />

          {/* Active Connecting Line Fill */}
          <div
            className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-(--color-highlight) transition-all duration-500"
            style={{
              width: `${Math.max(0, Math.min(100, ((activeStage - 1) / (steps.length - 1)) * 100))}%`,
            }}
          />

          {/* Steps */}
          {steps.map((step, idx) => {
            const stepNum = idx + 1;
            const isCompleted = stepNum < activeStage;
            const isCurrent = stepNum === activeStage;
            const StepIcon = step.icon;

            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                    isCurrent
                      ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) shadow-[0_0_16px_rgba(87,16,32,0.35)] scale-110"
                      : isCompleted
                        ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background)"
                        : "border-(--color-highlight)/20 bg-(--color-background) text-(--color-text-main)/40"
                  }`}
                >
                  <StepIcon className="h-5 w-5" />
                </div>
                <span
                  className={`mt-2.5 max-w-[80px] text-center text-[0.7rem] font-bold sm:max-w-none sm:text-xs ${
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
