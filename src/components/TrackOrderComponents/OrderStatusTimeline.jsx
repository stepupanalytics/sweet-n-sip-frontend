import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  LuCheck,
  LuClock3,
  LuCookingPot,
  LuStore,
  LuBike,
  LuCreditCard,
  LuPackageCheck,
  LuCircleX,
  LuBan,
  LuSparkles,
  LuPartyPopper,
  LuMapPin,
  LuPhone,
  LuArrowRight,
  LuUtensils,
  LuCalendarDays,
  LuCircleAlert,
} from "react-icons/lu";
import { formatEUR } from "../../utils/slotHelper";

export default function OrderStatusTimeline({ order }) {
  const { t } = useTranslation();

  if (!order) return null;

  const rawStatus = (order.operational_status || order.status || "created").toLowerCase();
  const operationalStatus = rawStatus.replace(/_/g, "-");
  const orderKind = order.order_kind || (order.requested_date ? "scheduled" : "today");
  const fulfillmentType = order.fulfillment_type || "delivery";
  const isDelivery = fulfillmentType === "delivery";
  const meaning = order.vite_status_meaning || {};
  const orderId = order.order_id || order.id || "";
  const totalAmount = order.total !== undefined && order.total !== null ? order.total : 0;
  const location = order.location || {};

  const canPay =
    meaning.can_pay === true ||
    (operationalStatus === "created" && orderKind === "today") ||
    operationalStatus === "accepted";

  // ── 1. Rejection State Card ───────────────────────────────────────────────
  if (operationalStatus === "rejected") {
    return (
      <div className="rounded-3xl border border-red-500/25 bg-red-500/10 p-6 text-center text-red-900 shadow-sm backdrop-blur-md sm:p-8">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/20 text-red-600 shadow-inner">
          <LuCircleX className="h-9 w-9" />
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-red-600/30 bg-red-500/15 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-red-800">
          {t("trackOrder.rejectedTitle", { defaultValue: "Booking Declined" })}
        </span>
        <h3 className="mt-2 text-xl font-bold text-red-900 sm:text-2xl">
          {meaning.label || t("trackOrder.rejectedTitle", { defaultValue: "Booking Declined" })}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-red-800">
          {meaning.description ||
            t("trackOrder.rejectedDesc", {
              defaultValue:
                "We apologize, but the restaurant was unable to accept this scheduled booking request.",
            })}
        </p>

        {order.order_notes && (
          <div className="mx-auto mt-4 max-w-md rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-900">
            <strong>
              {t("trackOrder.rejectionReason", { defaultValue: "Reason provided:" })}{" "}
            </strong>
            <span className="italic">"{order.order_notes}"</span>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/#menu"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-red-700 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-red-800"
          >
            <LuUtensils className="h-4 w-4" />
            <span>
              {t("trackOrder.selectAnotherSlot", { defaultValue: "Pick Another Time Slot" })}
            </span>
          </Link>
        </div>
      </div>
    );
  }

  // ── 2. Cancelled State Card ───────────────────────────────────────────────
  if (operationalStatus === "cancelled") {
    return (
      <div className="rounded-3xl border border-stone-500/25 bg-stone-500/10 p-6 text-center text-stone-900 shadow-sm backdrop-blur-md sm:p-8">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-stone-500/20 text-stone-600 shadow-inner">
          <LuBan className="h-9 w-9" />
        </div>
        <h3 className="text-xl font-bold text-stone-800 sm:text-2xl">
          {meaning.label || t("trackOrder.cancelledTitle", { defaultValue: "Order Cancelled" })}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm text-stone-700">
          {meaning.description ||
            t("trackOrder.cancelledDesc", {
              defaultValue: "This order has been cancelled and is no longer active.",
            })}
        </p>
        <div className="mt-5">
          <Link
            to="/#menu"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-(--color-highlight) px-5 py-2.5 text-xs font-bold text-(--color-background) shadow-md transition hover:-translate-y-0.5"
          >
            <LuUtensils className="h-4 w-4" />
            <span>{t("trackOrder.browseMenu", { defaultValue: "Browse Menu" })}</span>
          </Link>
        </div>
      </div>
    );
  }

  // ── 3. Scheduled Awaiting Acceptance Card ─────────────────────────────────
  if (orderKind === "scheduled" && operationalStatus === "created") {
    return (
      <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-6 shadow-[0_16px_36px_rgba(217,119,6,0.1)] backdrop-blur-md sm:p-8 text-center text-amber-950">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/20 text-amber-600 shadow-inner">
          <LuClock3 className="h-9 w-9 animate-pulse" />
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-amber-600/30 bg-amber-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900">
          {t("trackOrder.scheduledBadge", { defaultValue: "Scheduled Booking" })}
        </span>
        <h3 className="mt-2 text-2xl font-bold text-amber-900 sm:text-3xl">
          {t("trackOrder.awaitingTitle", { defaultValue: "Waiting for Restaurant Confirmation" })}
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-amber-900/90 sm:text-base">
          {t("trackOrder.awaitingDesc", {
            date: order.requested_date || "the selected date",
            time: order.requested_time || "the requested time",
            defaultValue: `Your scheduled booking for ${order.requested_date || ""} at ${order.requested_time || ""} has been submitted. Our restaurant will review and confirm shortly.`,
          })}
        </p>

        <div className="mx-auto mt-5 max-w-md rounded-2xl border border-amber-500/25 bg-amber-500/15 p-4 text-xs sm:text-sm text-amber-900">
          <p className="m-0 font-medium">
            💡 Once approved, you will receive a notification and a <strong>"Pay Now"</strong>{" "}
            button will appear right here to confirm your reservation.
          </p>
        </div>
      </div>
    );
  }

  // ── 4. Scheduled Booking Accepted (Hero "Pay Now" Banner) ─────────────────
  const isAcceptedScheduled =
    orderKind === "scheduled" && (operationalStatus === "accepted" || canPay);

  // ── Calculate Stepper Stages ──────────────────────────────────────────────
  // Stage 1: Confirmed / Placed
  // Stage 2: Kitchen Preparing
  // Stage 3: Ready for Pickup / Out for Delivery
  // Stage 4: Picked Up / Delivered
  let activeStage = 1;
  if (operationalStatus === "preparing" || operationalStatus === "ready-for-delivery") {
    activeStage = 2;
  } else if (operationalStatus === "out-for-delivery" || operationalStatus === "ready-for-pickup") {
    activeStage = 3;
  } else if (["delivered", "picked-up", "completed"].includes(operationalStatus)) {
    activeStage = 4;
  } else {
    // placed, created, accepted
    activeStage = 1;
  }

  const deliverySteps = [
    {
      key: "placed",
      label: t("trackOrder.stepPlaced", { defaultValue: "Order Confirmed" }),
      icon: LuCheck,
      desc: "Ticket sent to kitchen",
    },
    {
      key: "preparing",
      label: t("trackOrder.stepPreparing", { defaultValue: "Kitchen Preparing" }),
      icon: LuCookingPot,
      desc:
        operationalStatus === "ready-for-delivery"
          ? "Food packed & ready"
          : "Chefs actively cooking",
    },
    {
      key: "out",
      label: t("trackOrder.stepOutDelivery", { defaultValue: "Out for Delivery" }),
      icon: LuBike,
      desc: "Courier on the way",
    },
    {
      key: "delivered",
      label: t("trackOrder.stepDelivered", { defaultValue: "Delivered" }),
      icon: LuPackageCheck,
      desc: "Enjoy your meal!",
    },
  ];

  const pickupSteps = [
    {
      key: "placed",
      label: t("trackOrder.stepPlaced", { defaultValue: "Order Confirmed" }),
      icon: LuCheck,
      desc: "Ticket sent to kitchen",
    },
    {
      key: "preparing",
      label: t("trackOrder.stepPreparing", { defaultValue: "Kitchen Preparing" }),
      icon: LuCookingPot,
      desc: "Chefs actively cooking",
    },
    {
      key: "ready",
      label: t("trackOrder.stepReadyPickup", { defaultValue: "Ready for Pickup" }),
      icon: LuStore,
      desc: "Ready at the counter",
    },
    {
      key: "picked_up",
      label: t("trackOrder.stepPickedUp", { defaultValue: "Collected" }),
      icon: LuPackageCheck,
      desc: "Enjoy your meal!",
    },
  ];

  const steps = isDelivery ? deliverySteps : pickupSteps;

  return (
    <div className="space-y-6">
      {/* ── Scheduled Accepted HERO CTA Banner ─────────────────────────────── */}
      {isAcceptedScheduled && (
        <div className="relative overflow-hidden rounded-4xl border-2 border-emerald-500/40 bg-gradient-to-br from-emerald-500/15 via-emerald-500/10 to-transparent p-6 shadow-[0_20px_40px_rgba(16,185,129,0.15)] backdrop-blur-md sm:p-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            <div className="flex items-start gap-4 text-left">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                <LuPartyPopper className="h-7 w-7 animate-bounce" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  {t("trackOrder.acceptedTitle", { defaultValue: "Booking Accepted!" })}
                </span>
                <h3 className="mt-1 text-xl font-bold tracking-tight text-emerald-950 dark:text-emerald-100 sm:text-2xl">
                  {t("trackOrder.acceptedTitle", {
                    defaultValue: "Your Booking has been Accepted!",
                  })}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-emerald-900/90 dark:text-emerald-200/90 sm:text-sm">
                  {t("trackOrder.acceptedDesc", {
                    defaultValue:
                      "Please complete payment to finalize your booking and send your ticket to the kitchen queue.",
                  })}
                </p>
              </div>
            </div>

            <Link
              to={`/checkout/pay?order_id=${encodeURIComponent(orderId)}`}
              id="accepted-scheduled-pay-cta"
              className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-8 py-4 text-base font-bold text-white shadow-[0_10px_24px_rgba(16,185,129,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-[0_14px_30px_rgba(16,185,129,0.45)] sm:w-auto"
            >
              <LuCreditCard className="h-5 w-5" />
              <span>
                {totalAmount > 0
                  ? `${t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })} (${formatEUR(totalAmount)})`
                  : t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })}
              </span>
              <LuArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* ── Today Order Created (Payment Pending CTA) ────────────────────── */}
      {!isAcceptedScheduled && operationalStatus === "created" && canPay && (
        <div className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5 shadow-sm backdrop-blur-md sm:p-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3 text-left">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700">
                <LuCreditCard className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-amber-950 dark:text-amber-100">
                  {t("trackOrder.todayCreatedTitle", { defaultValue: "Payment Pending" })}
                </h4>
                <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
                  {t("trackOrder.todayCreatedDesc", {
                    defaultValue:
                      "Please complete payment to send your order to the kitchen queue.",
                  })}
                </p>
              </div>
            </div>

            <Link
              to={`/checkout/pay?order_id=${encodeURIComponent(orderId)}`}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-(--color-highlight) px-6 py-3 text-xs font-bold text-(--color-background) shadow-md transition hover:-translate-y-0.5 sm:w-auto sm:text-sm"
            >
              <LuCreditCard className="h-4 w-4" />
              <span>
                {totalAmount > 0
                  ? `${t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })} (${formatEUR(totalAmount)})`
                  : t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })}
              </span>
            </Link>
          </div>
        </div>
      )}

      {/* ── Context Specific Operational Status Notices ──────────────────── */}
      {operationalStatus === "ready-for-pickup" && (
        <div className="rounded-3xl border-2 border-emerald-500/40 bg-emerald-500/10 p-5 shadow-sm backdrop-blur-md sm:p-6 text-left">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-md">
              <LuStore className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                {t("trackOrder.stepReadyPickup", { defaultValue: "Ready for Pickup" })}
              </span>
              <h4 className="mt-1 text-lg font-bold text-emerald-950 dark:text-emerald-100">
                {t("trackOrder.readyPickupTitle", {
                  defaultValue: "Your Order is Ready for Pickup!",
                })}
              </h4>
              <p className="mt-1 text-xs text-emerald-900/90 dark:text-emerald-200/90 sm:text-sm">
                {t("trackOrder.readyPickupDesc", {
                  defaultValue:
                    "Your food is freshly packed and waiting for you at the restaurant counter.",
                })}
              </p>

              {location.name && (
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium text-emerald-950 dark:text-emerald-200">
                  <span className="flex items-center gap-1">
                    <LuMapPin className="h-3.5 w-3.5" />
                    <strong>{location.name}</strong>: {location.address || "Amsterdam"}
                  </span>
                  {location.phone && (
                    <a
                      href={`tel:${location.phone}`}
                      className="inline-flex items-center gap-1 font-bold underline hover:opacity-80"
                    >
                      <LuPhone className="h-3.5 w-3.5" />
                      <span>{location.phone}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {operationalStatus === "out-for-delivery" && (
        <div className="rounded-3xl border border-sky-500/30 bg-sky-500/10 p-5 shadow-sm backdrop-blur-md sm:p-6 text-left">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-500 text-white shadow-md">
              <LuBike className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2.5 py-0.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                {t("trackOrder.stepOutDelivery", { defaultValue: "Out for Delivery" })}
              </span>
              <h4 className="mt-1 text-lg font-bold text-sky-950 dark:text-sky-100">
                {t("trackOrder.outDeliveryTitle", { defaultValue: "Courier is on the Way!" })}
              </h4>
              <p className="mt-1 text-xs text-sky-900/90 dark:text-sky-200/90 sm:text-sm">
                {t("trackOrder.outDeliveryDesc", {
                  defaultValue:
                    "Your courier is en route to your delivery address with your freshly prepared meal.",
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {operationalStatus === "ready-for-delivery" && (
        <div className="rounded-3xl border border-amber-500/25 bg-amber-500/10 p-4 shadow-sm backdrop-blur-md text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-700">
              <LuPackageCheck className="h-5 w-5" />
            </div>
            <div>
              <h5 className="font-bold text-amber-950 dark:text-amber-100">
                {t("trackOrder.readyDeliveryTitle", { defaultValue: "Food is Packed & Ready" })}
              </h5>
              <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
                {t("trackOrder.readyDeliveryDesc", {
                  defaultValue:
                    "Your meal is freshly prepared and packed, waiting for courier dispatch.",
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {(operationalStatus === "delivered" || operationalStatus === "picked-up") && (
        <div className="rounded-3xl border-2 border-emerald-500/35 bg-emerald-500/10 p-5 text-center text-emerald-950 shadow-sm backdrop-blur-md sm:p-6">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
            <LuSparkles className="h-6 w-6" />
          </div>
          <h4 className="text-lg font-bold text-emerald-950 dark:text-emerald-100 sm:text-xl">
            {operationalStatus === "delivered"
              ? t("trackOrder.deliveredTitle", { defaultValue: "Delivered — Enjoy Your Meal!" })
              : t("trackOrder.pickedUpTitle", { defaultValue: "Picked Up — Enjoy Your Meal!" })}
          </h4>
          <p className="mt-1 text-xs text-emerald-900/85 dark:text-emerald-200/85 sm:text-sm">
            {operationalStatus === "delivered"
              ? t("trackOrder.deliveredDesc", {
                  defaultValue: "Your order has been delivered. Thank you for dining with Belqees!",
                })
              : t("trackOrder.pickedUpDesc", {
                  defaultValue: "Your order has been collected. Thank you for visiting Belqees!",
                })}
          </p>
        </div>
      )}

      {/* ── Main Progress Stepper Card ────────────────────────────────────── */}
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
              {meaning.label ||
                operationalStatus.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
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

        {/* Meaning Description */}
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
                        ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) shadow-[0_0_18px_rgba(87,16,32,0.4)] scale-110"
                        : isCompleted
                          ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background)"
                          : "border-(--color-highlight)/20 bg-(--color-background) text-(--color-text-main)/40"
                    }`}
                  >
                    {isCompleted ? (
                      <LuCheck className="h-5 w-5 stroke-[2.5]" />
                    ) : (
                      <StepIcon className="h-5 w-5" />
                    )}
                  </div>
                  <span
                    className={`mt-2.5 max-w-[85px] text-center text-[0.7rem] font-bold sm:max-w-none sm:text-xs ${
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
    </div>
  );
}
