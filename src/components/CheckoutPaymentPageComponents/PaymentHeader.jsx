import { useTranslation } from "react-i18next";
import { LuCreditCard } from "react-icons/lu";

export default function PaymentHeader({ orderId }) {
  const { t } = useTranslation();

  return (
    <div className="text-center">
      <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-(--color-highlight)/10 text-(--color-highlight)">
        <LuCreditCard className="h-10 w-10" />
      </div>

      <p className="inline-flex items-center gap-1.5 rounded-full border border-(--color-highlight)/25 bg-(--color-highlight)/10 px-4 py-1 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
        {t("checkout.paymentStep.badge", { defaultValue: "Order Created" })}
      </p>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-(--color-text-main) sm:text-3xl lg:text-4xl">
        {t("checkout.paymentStep.title", { defaultValue: "Order Ready for Payment" })}
      </h1>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-(--color-text-main)/80 sm:text-base">
        {t("checkout.paymentStep.subtitle", {
          orderId: orderId || "...",
          defaultValue: `Order #${orderId || ""} has been created. Preparing secure payment via Mollie...`,
        })}
      </p>
    </div>
  );
}
