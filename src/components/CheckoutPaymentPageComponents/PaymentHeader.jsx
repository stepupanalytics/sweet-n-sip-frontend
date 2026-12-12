import { useTranslation } from "react-i18next";
import { LuCreditCard, LuClock3, LuCircleAlert, LuCircleCheck } from "react-icons/lu";

export default function PaymentHeader({
  stateType = "payable", // "payable" | "expired" | "completed" | "error"
  isStripe = false,
  errorMessage,
  responsiveAlign = false,
}) {
  const { t } = useTranslation();

  let icon = <LuCreditCard className="h-10 w-10" />;
  let iconBg = "bg-(--color-highlight)/10 text-(--color-highlight)";
  let badgeText = t("paymentStep.badgePayable", { defaultValue: "Step 2 of 2 · Payment" });
  let badgeColor =
    "border-(--color-highlight)/25 bg-(--color-highlight)/10 text-(--color-highlight)";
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
    icon = <LuClock3 className="h-10 w-10" />;
    iconBg = "bg-amber-500/15 text-amber-600";
    badgeText = t("paymentStep.badgeExpired", { defaultValue: "Payment Window Expired" });
    badgeColor = "border-amber-600/25 bg-amber-500/10 text-amber-800";
    title = t("paymentStep.expiredTitle", { defaultValue: "Time to Pay Expired" });
    subtitle = t("paymentStep.expiredSubtitle", {
      defaultValue:
        "Your 10-minute payment window ended and your reserved items were released. Return to checkout to try again.",
    });
  } else if (stateType === "completed") {
    icon = <LuCircleCheck className="h-10 w-10" />;
    iconBg = "bg-emerald-500/15 text-emerald-600";
    badgeText = t("paymentStep.badgeCompleted", { defaultValue: "Order Placed" });
    badgeColor = "border-emerald-600/25 bg-emerald-500/10 text-emerald-800";
    title = t("paymentStep.completedTitle", { defaultValue: "Payment Confirmed" });
    subtitle = t("paymentStep.completedSubtitle", {
      defaultValue: "Your order has been received by the kitchen.",
    });
  } else if (stateType === "error") {
    icon = <LuCircleAlert className="h-10 w-10" />;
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
    <div className={responsiveAlign ? "text-center md:text-left" : "text-center"}>
      <div
        className={`mb-4 sm:mb-5 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl ${iconBg} ${
          responsiveAlign ? "mx-auto md:mx-0" : "mx-auto"
        }`}
      >
        <span className="[&>svg]:h-8 [&>svg]:w-8 sm:[&>svg]:h-10 sm:[&>svg]:w-10">{icon}</span>
      </div>

      <p
        className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 sm:px-4 py-0.5 sm:py-1 text-xs leading-snug font-bold uppercase tracking-wider ${badgeColor}`}
      >
        {badgeText}
      </p>

      <h1 className="mt-3 sm:mt-4 text-xl font-bold tracking-tight text-balance text-(--color-text-main) sm:text-2xl lg:text-3xl">
        {title}
      </h1>

      <p
        className={`mt-2.5 sm:mt-3 text-xs sm:text-sm leading-relaxed text-(--color-text-main)/80 ${
          responsiveAlign ? "mx-auto md:mx-0 max-w-xl" : "mx-auto max-w-xl"
        }`}
      >
        {subtitle}
      </p>
    </div>
  );
}
