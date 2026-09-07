import { useTranslation } from "react-i18next";
import { LuShieldCheck } from "react-icons/lu";
import { formatEUR } from "../../utils/slotHelper";

export default function PaymentDetailsCard({ orderId, order }) {
  const { t } = useTranslation();

  return (
    <div className="mx-auto mt-8 max-w-xl rounded-3xl border border-(--color-highlight)/15 bg-(--color-component-background)/40 p-6 text-left text-sm">
      <div className="flex items-center justify-between border-b border-(--color-highlight)/10 pb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
          Order ID
        </span>
        <span className="font-mono font-bold text-(--color-highlight)">{orderId || "Pending"}</span>
      </div>

      {order?.total !== undefined && order?.total !== null && (
        <div className="flex items-center justify-between border-b border-(--color-highlight)/10 py-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-(--color-text-main)/60">
            Total Amount
          </span>
          <span className="font-bold text-(--color-text-main)">{formatEUR(order.total)}</span>
        </div>
      )}

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-(--color-highlight)/15 bg-(--color-background)/80 p-3.5 text-xs text-(--color-text-main)/80">
        <LuShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-(--color-highlight)" />
        <div>
          <p className="m-0 font-semibold text-(--color-highlight)">
            Mollie Payment Integration (Step 2)
          </p>
          <p className="m-0 mt-0.5 text-(--color-text-main)/65">
            {t("checkout.paymentStep.notice", {
              defaultValue: "Feature 7 will connect directly to the Mollie payment gateway.",
            })}
          </p>
        </div>
      </div>
    </div>
  );
}
