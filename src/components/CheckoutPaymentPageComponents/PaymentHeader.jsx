import { useTranslation } from "../../translations/en";
import { LuCreditCard, LuClock3, LuCircleAlert, LuCircleCheck } from "react-icons/lu";

export default function PaymentHeader({
  stateType = "payable", // "payable" | "expired" | "completed" | "error"
  isStripe = false,
  errorMessage,
}) {
  const { t } = useTranslation();

  let icon = <LuCreditCard className="h-5 w-5 sm:h-6 sm:w-6" />;
  let iconBg = "bg-(--color-highlight)/10 text-(--color-highlight)";
  let badgeText = t("paymentStep.badgePayable", { defaultValue: "Step 2 of 2 Â· Payment" });
  let badgeColor =
    "border-(--color-highlight)/20 bg-(--color-highlight)/8 text-(--color-highlight)";
  let title = isStripe
    ? t("paymentStep.titleStripe", { defaultValue: "Complete Payment" })
    : t("paymentStep.title", { defaultValue: "Complete Payment (Demo)" });
  let subtitle = isStripe
    ? t("paymentStep.subtitleStripe", {
        defaultValue: "Enter your card details below to pay and send your order to the kitchen.",
      })
    : t("paymentStep.subtitle", {
        defaultValue:
          "Review your order details and confirm payment to place your order with the kitchen.",
      });

  if (stateType === "expired") {
    icon = <LuClock3 className="h-5 w-5 sm:h-6 sm:w-6" />;
    iconBg = "bg-amber-500/15 text-amber-700";
    badgeText = t("paymentStep.badgeExpired", { defaultValue: "Payment Window Expired" });
    badgeColor = "border-amber-600/25 bg-amber-500/10 text-amber-800";
    title = t("paymentStep.expiredTitle", { defaultValue: "Time to Pay Expired" });
    subtitle = t("paymentStep.expiredSubtitle", {
      defaultValue:
        "Your 10-minute payment window ended and your reserved items were released. Return to checkout to try again.",
    });
  } else if (stateType === "completed") {
    icon = <LuCircleCheck className="h-5 w-5 sm:h-6 sm:w-6" />;
    iconBg = "bg-emerald-500/15 text-emerald-700";
    badgeText = t("paymentStep.badgeCompleted", { defaultValue: "Order Placed" });
    badgeColor = "border-emerald-600/25 bg-emerald-500/10 text-emerald-800";
    title = t("paymentStep.completedTitle", { defaultValue: "Payment Confirmed" });
    subtitle = t("paymentStep.completedSubtitle", {
      defaultValue: "Your order has been received by the kitchen.",
    });
  } else if (stateType === "error") {
    icon = <LuCircleAlert className="h-5 w-5 sm:h-6 sm:w-6" />;
    iconBg = "bg-red-500/15 text-red-600";
    badgeText = t("paymentStep.errorBadge", { defaultValue: "Checkout Error" });
    badgeColor = "border-red-600/25 bg-red-500/10 text-red-700";
    title = t("paymentStep.errorTitle", { defaultValue: "Unable to Load Payment" });
    subtitle =
      errorMessage ||
      t("paymentStep.noCartId", {
        defaultValue: "No active checkout session found. Please start checkout again.",
      });
  }

  return (
    <div className="text-left">
      <div className="flex items-start gap-3.5 sm:gap-4">
        <div
          className={`flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={`m-0 inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.68rem] leading-snug font-bold uppercase tracking-wider ${badgeColor}`}
          >
            {badgeText}
          </p>
          <h1 className="m-0 mt-1.5 text-lg font-bold tracking-tight text-(--color-text-main) sm:text-xl lg:text-2xl">
            {title}
          </h1>
          <p className="m-0 mt-1 text-xs sm:text-sm leading-relaxed text-(--color-text-main)/75">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}
