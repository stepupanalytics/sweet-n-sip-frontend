import { useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuArrowLeft } from "react-icons/lu";
import PaymentHeader from "../components/CheckoutPaymentPageComponents/PaymentHeader";
import PaymentDetailsCard from "../components/CheckoutPaymentPageComponents/PaymentDetailsCard";

export default function CheckoutPaymentPage({ navigateToSection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const orderId =
    searchParams.get("order_id") || location.state?.orderId || location.state?.order?.id;
  const order = location.state?.order;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleReturnHome = () => {
    if (navigateToSection) {
      navigateToSection("home");
    } else {
      navigate("/");
    }
  };

  return (
    <main className="relative isolate min-h-[80vh] overflow-hidden bg-(--color-background) py-12 text-(--color-text-main) sm:py-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(234,140,37,0.14),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(87,16,32,0.14),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-(--color-component-background)/50 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
        <header className="mb-6 flex items-center justify-between border-b border-(--color-highlight)/12 pb-4">
          <button
            type="button"
            onClick={handleReturnHome}
            className="flex cursor-pointer items-center gap-2.5 transition hover:opacity-90"
            aria-label="Return to home"
          >
            <img
              src="/belqees-logo.png"
              alt="Belqees"
              className="h-10 w-10 rounded-full border border-(--color-highlight) object-cover shadow-xs"
            />
            <span className="text-base font-bold tracking-tight text-(--color-text-main) sm:text-lg">
              Belqees
            </span>
          </button>
          <button
            type="button"
            onClick={handleReturnHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-(--color-highlight) transition hover:underline sm:text-sm"
          >
            <LuArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Home</span>
          </button>
        </header>

        <div className="rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-6 shadow-[0_24px_48px_rgba(87,16,32,0.12)] backdrop-blur-md sm:p-10 text-center">
          <PaymentHeader orderId={orderId} />

          <PaymentDetailsCard orderId={orderId} order={order} />

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              id="payment-return-home-btn"
              type="button"
              onClick={handleReturnHome}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-8 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(87,16,32,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(87,16,32,0.36)]"
            >
              <LuArrowLeft className="h-5 w-5" />
              {t("checkout.paymentStep.button", { defaultValue: "Back to Home" })}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
