import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LuArrowLeft,
  LuCircleAlert,
  LuCreditCard,
  LuLoaderCircle,
  LuRefreshCw,
  LuUtensils,
  LuNavigation,
  LuShieldCheck,
} from "react-icons/lu";
import { useCart } from "../context/CartContext";
import { getPaymentEligibility, confirmPayment } from "../services/checkoutService";
import { formatEUR } from "../utils/slotHelper";
import PaymentHeader from "../components/CheckoutPaymentPageComponents/PaymentHeader";
import PaymentDetailsCard from "../components/CheckoutPaymentPageComponents/PaymentDetailsCard";
import PageLoader from "../components/Loader/PageLoader";

export default function CheckoutPaymentPage({ navigateToSection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

  const orderId =
    searchParams.get("order_id") ||
    searchParams.get("id") ||
    location.state?.orderId ||
    location.state?.order?.id ||
    "";

  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [isAwaitingAcceptanceError, setIsAwaitingAcceptanceError] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const fetchEligibility = useCallback(
    async targetOrderId => {
      if (!targetOrderId) {
        setApiError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setApiError(null);
      setIsAwaitingAcceptanceError(false);

      try {
        const data = await getPaymentEligibility(targetOrderId);
        // If order is already paid/placed, redirect immediately to tracking
        if (
          data?.operational_status === "placed" ||
          data?.status === "already_paid" ||
          [
            "preparing",
            "ready-for-pickup",
            "ready_for_pickup",
            "ready-for-delivery",
            "ready_for_delivery",
            "out-for-delivery",
            "out_for_delivery",
            "delivered",
            "picked-up",
            "picked_up",
            "completed",
          ].includes(data?.operational_status)
        ) {
          navigate(`/track-order?order_id=${encodeURIComponent(targetOrderId)}`, { replace: true });
          return;
        }
        setOrder(data);
      } catch (err) {
        const errMsg =
          err?.errors && Array.isArray(err.errors) && err.errors.length > 0
            ? err.errors.map(e => e.message).join(" • ")
            : err?.message || "Failed to load order details.";

        // Check if error is due to scheduled order not accepted yet
        const isNotAccepted =
          errMsg.toLowerCase().includes("not been accepted") ||
          errMsg.toLowerCase().includes("awaiting acceptance") ||
          err?.data?.status === "awaiting_acceptance" ||
          err?.data?.operational_status === "created";

        if (isNotAccepted) {
          setIsAwaitingAcceptanceError(true);
          setOrder(
            prev =>
              prev || {
                order_id: targetOrderId,
                order_kind: "scheduled",
                operational_status: "created",
              }
          );
        } else {
          setApiError(errMsg);
        }
      } finally {
        setLoading(false);
      }
    },
    [navigate]
  );

  useEffect(() => {
    if (orderId) {
      fetchEligibility(orderId);
    } else {
      setLoading(false);
      setApiError(t("paymentStep.noOrderId", { defaultValue: "No order ID provided in URL." }));
    }
  }, [orderId, fetchEligibility, t]);

  const handleConfirmPayment = async () => {
    if (!orderId || submitting) return;

    setSubmitting(true);
    setApiError(null);

    try {
      const response = await confirmPayment(orderId);

      // Successfully placed & confirmed with kitchen: Clear frontend cart
      clearCart();

      // Redirect directly to track order page
      const targetId = response?.order_id || response?.order?.id || orderId;
      navigate(`/track-order?order_id=${encodeURIComponent(targetId)}`, { replace: true });
    } catch (err) {
      const errMsg =
        err?.errors && Array.isArray(err.errors) && err.errors.length > 0
          ? err.errors.map(e => e.message).join(" • ")
          : err?.message || "Payment confirmation failed. Please try again.";
      setApiError(errMsg);
      setSubmitting(false);
    }
  };

  const handleReturnHome = () => {
    if (navigateToSection) {
      navigateToSection("home");
    } else {
      navigate("/");
    }
  };

  const handleGoToMenu = () => {
    if (navigateToSection) {
      navigateToSection("menu");
    } else {
      navigate("/#menu");
    }
  };

  // If initial load without existing order data, use the appwide PageLoader
  if (loading && !order) {
    return <PageLoader />;
  }

  // Derive State Matrix
  let stateType = "payable";
  if (isAwaitingAcceptanceError) {
    stateType = "awaiting_acceptance";
  } else if ((apiError && !order) || !orderId) {
    stateType = "error";
  } else if (order?.operational_status === "rejected" || order?.status === "rejected") {
    stateType = "rejected";
  } else if (order?.operational_status === "cancelled" || order?.status === "cancelled") {
    stateType = "cancelled";
  } else if (
    order?.status === "awaiting_acceptance" ||
    (order?.order_kind === "scheduled" &&
      order?.operational_status === "created" &&
      !order?.can_pay)
  ) {
    stateType = "awaiting_acceptance";
  } else if (order?.can_pay === true || order?.status === "payable") {
    stateType = "payable";
  }

  return (
    <main className="relative isolate min-h-[85vh] overflow-clip bg-(--color-background) py-8 sm:py-12 md:py-14 text-(--color-text-main)">
      {/* Background Ambience */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,109,83,0.12),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(27,56,43,0.1),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-(--color-component-background)/45 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-3 sm:px-6 lg:px-8">
        {/* Header Navigation */}
        <header className="mb-5 sm:mb-6 flex items-center justify-between gap-3 border-b border-(--color-highlight)/12 pb-3.5 sm:pb-4">
          <button
            type="button"
            onClick={handleReturnHome}
            className="flex shrink-0 cursor-pointer items-center gap-2 sm:gap-2.5 transition hover:opacity-90"
            aria-label="Return to home"
          >
            <img
              src="/61bcb6e4f68b4dd3a2fd59ae_Mima_Primary_Logo_Dark_Green-p-500.png"
              alt="Mima"
              className="h-8 sm:h-9 w-auto object-contain"
            />
            <span className="text-base font-bold tracking-tight text-(--color-text-main) sm:text-lg">
              Mima
            </span>
          </button>
          <button
            type="button"
            onClick={handleReturnHome}
            className="inline-flex min-w-0 cursor-pointer items-center gap-1 text-right text-xs font-semibold text-(--color-highlight) transition hover:underline sm:text-sm"
          >
            <LuArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>{t("paymentStep.button", { defaultValue: "Return to Home" })}</span>
          </button>
        </header>

        {/* Global API Error Alert (when order is loaded but an action failed) */}
        {apiError && order && (
          <div
            role="alert"
            className="mb-5 sm:mb-6 flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs sm:text-sm text-red-800 shadow-xs"
          >
            <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div className="min-w-0 flex-1 wrap-break-word">
              <strong className="font-semibold">Notice: </strong>
              <span>{apiError}</span>
            </div>
          </div>
        )}

        {/* Content Section */}
        {!order || !order.items || order.items.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-3xl sm:rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-6 sm:p-10 text-center shadow-[0_24px_48px_rgba(27,56,43,0.09)] backdrop-blur-md">
            <PaymentHeader
              stateType={stateType}
              orderId={orderId}
              displayId={order?.display_id || order?.order?.display_id}
              requestedDate={order?.requested_date || order?.order?.requested_date}
              requestedTime={order?.requested_time || order?.order?.requested_time}
              errorMessage={apiError}
            />
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleReturnHome}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40"
              >
                <LuArrowLeft className="h-4 w-4" />
                <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Responsive Layout: Horizontal on Tablet & Desktop (md+), Vertical on Mobile */
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_1.15fr] lg:grid-cols-[1fr_1.25fr] md:gap-6 lg:gap-8 items-start">
            {/* Left Column: Status, Message, Actions & Security Note
                (sticks only when the viewport is tall enough to show all of it; no navbar on checkout) */}
            <div className="flex min-w-0 flex-col gap-4 md:top-6 md:[@media(min-height:44rem)]:sticky">
              <div className="rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-5 sm:p-6 md:p-7 shadow-[0_20px_40px_rgba(27,56,43,0.08)] backdrop-blur-md">
                <PaymentHeader
                  stateType={stateType}
                  orderId={orderId}
                  displayId={order?.display_id || order?.order?.display_id}
                  requestedDate={order?.requested_date || order?.order?.requested_date}
                  requestedTime={order?.requested_time || order?.order?.requested_time}
                  errorMessage={apiError}
                  responsiveAlign
                />

                {/* Action Buttons based on State */}
                <div className="mt-6 space-y-2.5 sm:space-y-3">
                  {stateType === "payable" && (
                    <>
                      <button
                        id="checkout-pay-submit-btn"
                        type="button"
                        onClick={handleConfirmPayment}
                        disabled={
                          submitting ||
                          (!order?.can_pay &&
                            order?.operational_status !== "accepted" &&
                            order?.operational_status !== "created")
                        }
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(27,56,43,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(27,56,43,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
                      >
                        {submitting ? (
                          <>
                            <LuLoaderCircle className="h-5 w-5 animate-spin" />
                            <span>
                              {t("paymentStep.processing", {
                                defaultValue: "Processing Payment...",
                              })}
                            </span>
                          </>
                        ) : (
                          <>
                            <LuCreditCard className="h-5 w-5" />
                            <span>
                              {(order?.total !== undefined && order?.total !== null) ||
                              (order?.order?.total !== undefined && order?.order?.total !== null)
                                ? t("paymentStep.payButton", {
                                    amount: formatEUR(order?.total ?? order?.order?.total),
                                    defaultValue: `Pay ${formatEUR(order?.total ?? order?.order?.total)} & Place Order`,
                                  })
                                : t("paymentStep.payButtonGeneric", {
                                    defaultValue: "Confirm Payment & Place Order",
                                  })}
                            </span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleReturnHome}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-5 py-3 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40"
                      >
                        <LuArrowLeft className="h-4 w-4" />
                        <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                      </button>
                    </>
                  )}

                  {stateType === "awaiting_acceptance" && (
                    <>
                      <button
                        type="button"
                        onClick={() => fetchEligibility(orderId)}
                        disabled={loading}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(27,56,43,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(27,56,43,0.3)] disabled:opacity-50"
                      >
                        <LuRefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                        <span>
                          {t("paymentStep.refreshStatus", { defaultValue: "Check Status Again" })}
                        </span>
                      </button>
                      {orderId && (
                        <Link
                          to={`/track-order?order_id=${encodeURIComponent(orderId)}`}
                          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-5 py-3 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40"
                        >
                          <LuNavigation className="h-4 w-4 text-(--color-highlight)" />
                          <span>
                            {t("paymentStep.trackOrderBtn", {
                              defaultValue: "View Order Tracking",
                            })}
                          </span>
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleReturnHome}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/20 bg-(--color-background) px-5 py-2.5 text-xs sm:text-sm font-semibold text-(--color-text-main)/80 transition duration-200 hover:bg-(--color-component-background)/40"
                      >
                        <LuArrowLeft className="h-4 w-4" />
                        <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                      </button>
                    </>
                  )}

                  {(stateType === "rejected" || stateType === "cancelled") && (
                    <>
                      <button
                        type="button"
                        onClick={handleGoToMenu}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(27,56,43,0.22)] transition duration-200 hover:-translate-y-0.5"
                      >
                        <LuUtensils className="h-4 w-4" />
                        <span>{t("paymentStep.exploreMenu", { defaultValue: "Browse Menu" })}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleReturnHome}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-5 py-3 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40"
                      >
                        <LuArrowLeft className="h-4 w-4" />
                        <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                      </button>
                    </>
                  )}

                  {stateType === "error" && (
                    <>
                      {orderId && (
                        <button
                          type="button"
                          onClick={() => fetchEligibility(orderId)}
                          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(27,56,43,0.22)] transition duration-200 hover:-translate-y-0.5"
                        >
                          <LuRefreshCw className="h-4 w-4" />
                          <span>{t("paymentStep.tryAgain", { defaultValue: "Try Again" })}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleReturnHome}
                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-5 py-3 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40"
                      >
                        <LuArrowLeft className="h-4 w-4" />
                        <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Demo Notice Alert */}
              {stateType === "payable" && (
                <div className="flex items-start gap-3 rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/35 p-3.5 sm:p-4 text-xs text-(--color-text-main)/80">
                  <LuShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-(--color-highlight)" />
                  <div>
                    <p className="m-0 font-semibold text-(--color-highlight)">
                      {t("paymentStep.demoNoticeTitle", { defaultValue: "Demo / POC Mode" })}
                    </p>
                    <p className="m-0 mt-0.5 leading-relaxed text-(--color-text-main)/75">
                      {t("paymentStep.demoNotice", {
                        defaultValue:
                          "External payment gateway redirects are disabled in this demo. Confirming sets the order directly to placed in the kitchen queue.",
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Order Details Summary */}
            <div className="w-full min-w-0">
              <PaymentDetailsCard order={order} showDemoNotice={false} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
