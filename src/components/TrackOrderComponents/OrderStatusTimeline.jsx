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
import { formatMoney } from "../../utils/slotHelper";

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
      <div className="rounded-3xl border border-red-500/25 bg-red-500/10 p-6 text-center text-red-900 shadow-[0_16px_32px_rgba(239,68,68,0.08)] backdrop-blur-md sm:p-8">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/20 text-red-600 shadow-inner">
          <LuCircleX className="h-9 w-9" />
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-red-600/30 bg-red-500/15 px-3.5 py-0.5 text-xs font-bold uppercase tracking-wider text-red-800">
          {t("trackOrder.rejectedTitle", { defaultValue: "Booking Declined" })}
        </span>
        <h3 className="mt-2 text-xl font-bold text-red-900 sm:text-2xl">
          {meaning.label || t("trackOrder.rejectedTitle", { defaultValue: "Booking Declined" })}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-xs sm:text-sm leading-relaxed text-red-800">
          {meaning.description ||
            t("trackOrder.rejectedDesc", {
              defaultValue:
                "We apologize, but the restaurant was unable to accept this scheduled booking request.",
            })}
        </p>

        {order.order_notes && (
          <div className="mx-auto mt-4 max-w-md rounded-2xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs text-red-900">
            <strong>
              {t("trackOrder.rejectionReason", { defaultValue: "Reason provided:" })}{" "}
            </strong>
            <span className="italic">"{order.order_notes}"</span>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/#menu"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-red-700 px-6 py-3 text-xs sm:text-sm font-bold text-white shadow-md transition hover:bg-red-800"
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
      <div className="rounded-3xl border border-stone-500/25 bg-stone-500/10 p-6 text-center text-stone-900 shadow-[0_16px_32px_rgba(20,26,68,0.06)] backdrop-blur-md sm:p-8">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-500/20 text-stone-600 shadow-inner">
          <LuBan className="h-9 w-9" />
        </div>
        <h3 className="text-xl font-bold text-stone-800 sm:text-2xl">
          {meaning.label || t("trackOrder.cancelledTitle", { defaultValue: "Order Cancelled" })}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-xs sm:text-sm text-stone-700">
          {meaning.description ||
            t("trackOrder.cancelledDesc", {
              defaultValue: "This order has been cancelled and is no longer active.",
            })}
        </p>
        <div className="mt-5">
          <Link
            to="/#menu"
            className="inline-flex items-center gap-1.5 rounded-2xl bg-(--color-highlight) px-6 py-3 text-xs sm:text-sm font-bold text-(--color-background) shadow-[0_8px_20px_rgba(20,26,68,0.22)] transition hover:-translate-y-0.5"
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
        <div className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-600 shadow-inner">
          <LuClock3 className="h-9 w-9 animate-pulse" />
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-600/30 bg-amber-500/20 px-3.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-900">
          {t("trackOrder.scheduledBadge", { defaultValue: "Scheduled Booking" })}
        </span>
        <h3 className="mt-2 text-2xl font-bold text-amber-900 sm:text-3xl">
          {t("trackOrder.awaitingTitle", { defaultValue: "Waiting for Restaurant Confirmation" })}
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-xs sm:text-base leading-relaxed text-amber-900/90">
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
      desc: t("trackOrder.descPlaced", { defaultValue: "Sent to kitchen" }),
    },
    {
      key: "preparing",
      label: t("trackOrder.stepPreparing", { defaultValue: "Kitchen Preparing" }),
      icon: LuCookingPot,
      desc:
        operationalStatus === "ready-for-delivery"
          ? t("trackOrder.descPacked", { defaultValue: "Food packed & ready" })
          : t("trackOrder.descCooking", { defaultValue: "Chefs cooking" }),
    },
    {
      key: "out",
      label: t("trackOrder.stepOutDelivery", { defaultValue: "Out for Delivery" }),
      icon: LuBike,
      desc: t("trackOrder.descCourier", { defaultValue: "Courier on the way" }),
    },
    {
      key: "delivered",
      label: t("trackOrder.stepDelivered", { defaultValue: "Delivered" }),
      icon: LuPackageCheck,
      desc: t("trackOrder.descDelivered", { defaultValue: "Enjoy your meal!" }),
    },
  ];

  const pickupSteps = [
    {
      key: "placed",
      label: t("trackOrder.stepPlaced", { defaultValue: "Order Confirmed" }),
      icon: LuCheck,
      desc: t("trackOrder.descPlaced", { defaultValue: "Sent to kitchen" }),
    },
    {
      key: "preparing",
      label: t("trackOrder.stepPreparing", { defaultValue: "Kitchen Preparing" }),
      icon: LuCookingPot,
      desc: t("trackOrder.descCooking", { defaultValue: "Chefs cooking" }),
    },
    {
      key: "ready",
      label: t("trackOrder.stepReadyPickup", { defaultValue: "Ready for Pickup" }),
      icon: LuStore,
      desc: t("trackOrder.descReadyCounter", { defaultValue: "Ready at counter" }),
    },
    {
      key: "picked_up",
      label: t("trackOrder.stepPickedUp", { defaultValue: "Collected" }),
      icon: LuPackageCheck,
      desc: t("trackOrder.descEnjoy", { defaultValue: "Enjoy your meal!" }),
    },
  ];

  const steps = isDelivery ? deliverySteps : pickupSteps;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* ── Scheduled Accepted HERO CTA Banner ─────────────────────────────── */}
      {isAcceptedScheduled && (
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border-2 border-emerald-500/40 bg-emerald-500/15 p-5 sm:p-6 shadow-[0_16px_36px_rgba(16,185,129,0.15)] backdrop-blur-md">
          <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
            <div className="flex items-start gap-3.5 sm:gap-4 text-left">
              <div className="flex h-13 w-13 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
                <LuPartyPopper className="h-6 w-6 sm:h-7 sm:w-7 animate-bounce" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-500/20 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-950">
                  {t("trackOrder.acceptedTitle", { defaultValue: "Booking Accepted!" })}
                </span>
                <h3 className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-emerald-950">
                  {t("trackOrder.acceptedTitle", {
                    defaultValue: "Your Booking has been Accepted!",
                  })}
                </h3>
                <p className="mt-1 text-xs sm:text-sm font-medium leading-relaxed text-emerald-900">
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
              className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-7 py-3.5 text-sm sm:text-base font-bold text-white shadow-[0_10px_24px_rgba(16,185,129,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-[0_14px_30px_rgba(16,185,129,0.45)] sm:w-auto"
            >
              <LuCreditCard className="h-5 w-5" />
              <span>
                {totalAmount > 0
                  ? `${t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })} (${formatMoney(totalAmount)})`
                  : t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })}
              </span>
              <LuArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* ── Today Order Created (Payment Pending CTA) ────────────────────── */}
      {!isAcceptedScheduled && operationalStatus === "created" && canPay && (
        <div className="rounded-2xl sm:rounded-3xl border-2 border-amber-500/35 bg-amber-500/15 p-4 sm:p-5 shadow-[0_12px_28px_rgba(217,119,6,0.1)] backdrop-blur-md">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3.5 text-left">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/25">
                <LuCreditCard className="h-6 w-6" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-600/30 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-amber-950">
                  Action Required
                </span>
                <h4 className="mt-0.5 font-bold text-base sm:text-lg text-amber-950">
                  {t("trackOrder.todayCreatedTitle", { defaultValue: "Payment Pending" })}
                </h4>
                <p className="mt-0.5 text-xs sm:text-sm font-medium text-amber-900">
                  {t("trackOrder.todayCreatedDesc", {
                    defaultValue:
                      "Please complete payment to send your order to the kitchen queue.",
                  })}
                </p>
              </div>
            </div>

            <Link
              to={`/checkout/pay?order_id=${encodeURIComponent(orderId)}`}
              className="inline-flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-xs sm:text-sm font-bold text-white shadow-[0_8px_20px_rgba(20,26,68,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(20,26,68,0.35)] active:scale-[0.99] sm:w-auto"
            >
              <LuCreditCard className="h-4 w-4" />
              <span>
                {totalAmount > 0
                  ? `${t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })} (${formatMoney(totalAmount)})`
                  : t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })}
              </span>
            </Link>
          </div>
        </div>
      )}

      {/* ── Context Specific Operational Status Notices ──────────────────── */}
      {operationalStatus === "ready-for-pickup" && (
        <div className="rounded-2xl sm:rounded-3xl border-2 border-emerald-500/40 bg-emerald-500/15 p-4 sm:p-5 shadow-[0_12px_28px_rgba(16,185,129,0.12)] backdrop-blur-md text-left">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
              <LuStore className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-600/30 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-emerald-950">
                {t("trackOrder.stepReadyPickup", { defaultValue: "Ready for Pickup" })}
              </span>
              <h4 className="mt-0.5 text-base sm:text-lg font-bold text-emerald-950">
                {t("trackOrder.readyPickupTitle", {
                  defaultValue: "Your Order is Ready for Pickup!",
                })}
              </h4>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-emerald-900">
                {t("trackOrder.readyPickupDesc", {
                  defaultValue:
                    "Your food is freshly packed and waiting for you at the restaurant counter.",
                })}
              </p>

              {location.name && (
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold text-emerald-950">
                  <span className="flex items-center gap-1.5 rounded-xl bg-emerald-500/15 border border-emerald-600/25 px-2.5 py-1">
                    <LuMapPin className="h-3.5 w-3.5 text-emerald-700" />
                    <span>
                      <strong>{location.name}</strong>: {location.address || "London"}
                    </span>
                  </span>
                  {location.phone && (
                    <a
                      href={`tel:${location.phone}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/15 border border-emerald-600/25 px-2.5 py-1 text-emerald-950 hover:bg-emerald-500/25 transition"
                    >
                      <LuPhone className="h-3.5 w-3.5 text-emerald-700" />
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
        <div className="rounded-2xl sm:rounded-3xl border-2 border-sky-500/40 bg-sky-500/15 p-4 sm:p-5 shadow-[0_12px_28px_rgba(14,165,233,0.12)] backdrop-blur-md text-left">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-md shadow-sky-600/30">
              <LuBike className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 border border-sky-600/30 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-sky-950">
                {t("trackOrder.stepOutDelivery", { defaultValue: "Out for Delivery" })}
              </span>
              <h4 className="mt-0.5 text-base sm:text-lg font-bold text-sky-950">
                {t("trackOrder.outDeliveryTitle", { defaultValue: "Courier is on the Way!" })}
              </h4>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-sky-900">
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
        <div className="rounded-2xl sm:rounded-3xl border-2 border-amber-500/35 bg-amber-500/15 p-4 sm:p-5 shadow-[0_12px_28px_rgba(217,119,6,0.1)] backdrop-blur-md text-left">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-md shadow-amber-500/25">
              <LuPackageCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 border border-amber-600/30 px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-amber-950">
                Preparation Complete
              </span>
              <h5 className="mt-0.5 font-bold text-base sm:text-lg text-amber-950">
                {t("trackOrder.readyDeliveryTitle", { defaultValue: "Food is Packed & Ready" })}
              </h5>
              <p className="mt-0.5 text-xs sm:text-sm font-medium text-amber-900">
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
        <div className="rounded-2xl sm:rounded-3xl border-2 border-emerald-500/40 bg-emerald-500/15 p-5 text-center text-emerald-950 shadow-[0_12px_28px_rgba(16,185,129,0.12)] backdrop-blur-md sm:p-6">
          <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
            <LuSparkles className="h-6 w-6" />
          </div>
          <h4 className="text-lg font-bold text-emerald-950 sm:text-xl">
            {operationalStatus === "delivered"
              ? t("trackOrder.deliveredTitle", { defaultValue: "Delivered — Enjoy Your Meal!" })
              : t("trackOrder.pickedUpTitle", { defaultValue: "Picked Up — Enjoy Your Meal!" })}
          </h4>
          <p className="mt-1 text-xs sm:text-sm font-medium text-emerald-900">
            {operationalStatus === "delivered"
              ? t("trackOrder.deliveredDesc", {
                  defaultValue: "Your order has been delivered. Thank you for choosing Sweet'N'Sip!",
                })
              : t("trackOrder.pickedUpDesc", {
                  defaultValue: "Your order has been collected. Thank you for visiting Sweet'N'Sip!",
                })}
          </p>
        </div>
      )}

      {/* ── Main Progress Stepper Card ────────────────────────────────────── */}
      <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-5 sm:p-7 md:p-8 shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md">
        {/* Live Status Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--color-highlight)/10 pb-4 sm:pb-5">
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
              className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3 text-xs sm:text-sm font-bold text-(--color-background) shadow-[0_8px_20px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(20,26,68,0.3)]"
            >
              <LuCreditCard className="h-4 w-4" />
              <span>{t("trackOrder.actionPayNow", { defaultValue: "Complete Payment" })}</span>
            </Link>
          )}
        </div>

        {/* Meaning Description */}
        {meaning.description && (
          <div className="mt-3 sm:mt-4 rounded-2xl border border-(--color-highlight)/10 bg-(--color-component-background)/30 p-3 sm:p-3.5 text-xs sm:text-sm leading-relaxed text-(--color-text-main)/85">
            {meaning.description}
          </div>
        )}

        {/* Progress Stepper Bar */}
        <div className="mt-8 sm:mt-10 pt-1 pb-2">
          <div className="flex w-full">
            {steps.map((step, idx) => {
              const stepNum = idx + 1;
              const isCompleted = stepNum < activeStage;
              const isCurrent = stepNum === activeStage;
              const isSegmentCompleted = stepNum < activeStage;
              const StepIcon = step.icon;

              return (
                <div key={step.key} className="relative flex flex-1 flex-col items-center">
                  {/* Connecting Line to next step */}
                  {idx < steps.length - 1 && (
                    <div className="absolute left-1/2 top-5 sm:top-6 -translate-y-1/2 w-full h-1.5 bg-(--color-highlight)/15 z-0">
                      <div
                        className={`h-full transition-all duration-500 ease-out ${
                          isSegmentCompleted ? "w-full bg-(--color-highlight)" : "w-0"
                        }`}
                      />
                    </div>
                  )}

                  {/* Icon Node */}
                  <div className="relative z-10 flex items-center justify-center">
                    <div
                      className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl transition-all duration-300 ${
                        isCurrent
                          ? "bg-(--color-highlight) text-(--color-background) shadow-[0_8px_24px_rgba(20,26,68,0.32)] ring-4 ring-(--color-highlight)/20 scale-110"
                          : isCompleted
                            ? "bg-(--color-highlight) text-(--color-background) shadow-xs"
                            : "border-2 border-(--color-highlight)/20 bg-(--color-background) text-(--color-text-main)/40"
                      }`}
                    >
                      {isCompleted ? (
                        <LuCheck className="h-5 w-5 stroke-[2.5]" />
                      ) : (
                        <StepIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                      )}
                    </div>
                  </div>

                  {/* Label & Description directly below the icon */}
                  <div className="mt-3 flex flex-col items-center text-center px-1">
                    <span
                      className={`text-[0.7rem] sm:text-xs font-bold leading-tight ${
                        isCurrent
                          ? "text-(--color-highlight)"
                          : isCompleted
                            ? "text-(--color-text-main)"
                            : "text-(--color-text-main)/40"
                      }`}
                    >
                      {step.label}
                    </span>
                    {step.desc && (
                      <span
                        className={`mt-0.5 hidden sm:block text-[0.65rem] leading-tight ${
                          isCurrent
                            ? "text-(--color-highlight)/80 font-medium"
                            : "text-(--color-text-main)/50"
                        }`}
                      >
                        {step.desc}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
