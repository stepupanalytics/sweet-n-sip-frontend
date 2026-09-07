import { useTranslation } from "react-i18next";
import { LuCreditCard, LuCheck, LuClock3, LuCircleAlert, LuBan, LuCircleX } from "react-icons/lu";

export default function PaymentHeader({
  stateType = "payable", // "payable" | "awaiting_acceptance" | "placed" | "rejected" | "cancelled" | "error"
  orderId,
  displayId,
  requestedDate,
  requestedTime,
  errorMessage,
}) {
  const { t } = useTranslation();
  const refNum = displayId ? `#${displayId}` : orderId ? `#${orderId}` : "";

  let icon = <LuCreditCard className="h-10 w-10" />;
  let iconBg = "bg-(--color-highlight)/10 text-(--color-highlight)";
  let badgeText = t("paymentStep.badgePayable", { defaultValue: "Ready to Pay" });
  let badgeColor =
    "border-(--color-highlight)/25 bg-(--color-highlight)/10 text-(--color-highlight)";
  let title = t("paymentStep.title", { defaultValue: "Complete Payment (Demo)" });
  let subtitle = t("paymentStep.subtitle", {
    orderId: refNum,
    defaultValue:
      "Review your order details and confirm payment to place your order with the kitchen.",
  });

  if (stateType === "placed") {
    icon = <LuCheck className="h-10 w-10" />;
    iconBg = "bg-emerald-500/15 text-emerald-600";
    badgeText = t("paymentStep.badgePlaced", { defaultValue: "Order Placed & Paid" });
    badgeColor = "border-emerald-600/25 bg-emerald-500/10 text-emerald-700";
    title = t("paymentStep.placedTitle", { defaultValue: "Order Placed & Paid!" });
    subtitle = t("paymentStep.placedSubtitle", {
      orderId: refNum,
      defaultValue: `Order ${refNum} has been confirmed and placed with the kitchen.`,
    });
  } else if (stateType === "awaiting_acceptance") {
    icon = <LuClock3 className="h-10 w-10" />;
    iconBg = "bg-amber-500/15 text-amber-600";
    badgeText = t("paymentStep.badgeAwaiting", {
      defaultValue: "Awaiting Restaurant Acceptance",
    });
    badgeColor = "border-amber-600/25 bg-amber-500/10 text-amber-800 dark:text-amber-300";
    title = t("paymentStep.awaitingTitle", { defaultValue: "Waiting for Restaurant Acceptance" });
    subtitle = t("paymentStep.awaitingSubtitle", {
      date: requestedDate || "",
      time: requestedTime || "",
      defaultValue: `Your scheduled order request for ${requestedDate || ""} at ${requestedTime || ""} has been received. You will receive an email once the restaurant confirms your order.`,
    });
  } else if (stateType === "rejected") {
    icon = <LuCircleX className="h-10 w-10" />;
    iconBg = "bg-red-500/15 text-red-600";
    badgeText = t("paymentStep.badgeRejected", { defaultValue: "Order Declined" });
    badgeColor = "border-red-600/25 bg-red-500/10 text-red-700";
    title = t("paymentStep.rejectedTitle", { defaultValue: "Order Declined" });
    subtitle = t("paymentStep.rejectedSubtitle", {
      defaultValue:
        "We apologize, but this scheduled order request was declined by the restaurant.",
    });
  } else if (stateType === "cancelled") {
    icon = <LuBan className="h-10 w-10" />;
    iconBg = "bg-stone-500/15 text-stone-600";
    badgeText = t("paymentStep.badgeCancelled", { defaultValue: "Order Cancelled" });
    badgeColor = "border-stone-600/25 bg-stone-500/10 text-stone-700";
    title = t("paymentStep.cancelledTitle", { defaultValue: "Order Cancelled" });
    subtitle = t("paymentStep.cancelledSubtitle", {
      defaultValue: "This order has been cancelled and cannot be paid.",
    });
  } else if (stateType === "error") {
    icon = <LuCircleAlert className="h-10 w-10" />;
    iconBg = "bg-red-500/15 text-red-600";
    badgeText = t("paymentStep.errorTitle", { defaultValue: "Unable to Load Order" });
    badgeColor = "border-red-600/25 bg-red-500/10 text-red-700";
    title = t("paymentStep.errorTitle", { defaultValue: "Unable to Load Order" });
    subtitle =
      errorMessage || t("paymentStep.noOrderId", { defaultValue: "No order ID provided in URL." });
  }

  return (
    <div className="text-center">
      <div
        className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full ${iconBg}`}
      >
        {icon}
      </div>

      <p
        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1 text-xs font-bold uppercase tracking-wider ${badgeColor}`}
      >
        {badgeText}
      </p>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-(--color-text-main) sm:text-3xl lg:text-4xl">
        {title}
      </h1>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-(--color-text-main)/80 sm:text-base">
        {subtitle}
      </p>
    </div>
  );
}
