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
} from "react-icons/lu";
import { useCart } from "../context/CartContext";
import { getPaymentEligibility, confirmPayment } from "../services/checkoutService";
import { formatEUR } from "../utils/slotHelper";
import PaymentHeader from "../components/CheckoutPaymentPageComponents/PaymentHeader";
import PaymentDetailsCard from "../components/CheckoutPaymentPageComponents/PaymentDetailsCard";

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

  // Derive State Matrix
  let stateType = "payable";
  if (loading) {
    stateType = "loading";
  } else if (isAwaitingAcceptanceError) {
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
    <main className="relative isolate min-h-[85vh] overflow-hidden bg-(--color-background) py-10 text-(--color-text-main) sm:py-14">
      {/* Background Ambience */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(234,140,37,0.12),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(87,16,32,0.14),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-(--color-component-background)/45 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
        {/* Header Navigation */}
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
            <span>{t("paymentStep.button", { defaultValue: "Return to Home" })}</span>
          </button>
        </header>

        {/* Global API Error Alert (when order is loaded but an action failed) */}
        {apiError && order && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-3.5 text-sm text-red-800 shadow-sm"
          >
            <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div className="flex-1">
              <strong className="font-semibold">Notice: </strong>
              <span>{apiError}</span>
            </div>
          </div>
        )}

        {/* Main Card */}
        <div className="rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-6 shadow-[0_24px_48px_rgba(87,16,32,0.12)] backdrop-blur-md sm:p-10 text-center">
          {loading ? (
            <div className="py-12 text-center">
              <LuLoaderCircle className="mx-auto h-10 w-10 animate-spin text-(--color-highlight)" />
              <p className="mt-4 text-sm font-semibold text-(--color-text-main)/80">
                {t("checkout.submitting", { defaultValue: "Loading order details..." })}
              </p>
            </div>
          ) : (
            <>
              <PaymentHeader
                stateType={stateType}
                orderId={orderId}
                displayId={order?.display_id || order?.order?.display_id}
                requestedDate={order?.requested_date || order?.order?.requested_date}
                requestedTime={order?.requested_time || order?.order?.requested_time}
                errorMessage={apiError}
              />

              {order && order.items && order.items.length > 0 && (
                <PaymentDetailsCard order={order} showDemoNotice={stateType === "payable"} />
              )}

              {/* Action Buttons based on State */}
              {stateType === "payable" && (
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-8 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(87,16,32,0.28)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(87,16,32,0.36)] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0 sm:w-auto"
                  >
                    {submitting ? (
                      <>
                        <LuLoaderCircle className="h-5 w-5 animate-spin" />
                        <span>
                          {t("paymentStep.processing", { defaultValue: "Processing Payment..." })}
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
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40 sm:w-auto"
                  >
                    <LuArrowLeft className="h-4 w-4" />
                    <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                  </button>
                </div>
              )}

              {stateType === "awaiting_acceptance" && (
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => fetchEligibility(orderId)}
                    disabled={loading}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-8 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(87,16,32,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(87,16,32,0.36)] disabled:opacity-50 sm:w-auto"
                  >
                    <LuRefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                    <span>
                      {t("paymentStep.refreshStatus", { defaultValue: "Check Status Again" })}
                    </span>
                  </button>
                  {orderId && (
                    <Link
                      to={`/track-order?order_id=${encodeURIComponent(orderId)}`}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40 sm:w-auto"
                    >
                      <LuNavigation className="h-4 w-4 text-(--color-highlight)" />
                      <span>
                        {t("paymentStep.trackOrderBtn", { defaultValue: "View Order Tracking" })}
                      </span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleReturnHome}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40 sm:w-auto"
                  >
                    <LuArrowLeft className="h-4 w-4" />
                    <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                  </button>
                </div>
              )}

              {(stateType === "rejected" || stateType === "cancelled") && (
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleGoToMenu}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-8 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(87,16,32,0.28)] transition hover:-translate-y-0.5 sm:w-auto"
                  >
                    <LuUtensils className="h-4 w-4" />
                    <span>{t("paymentStep.exploreMenu", { defaultValue: "Browse Menu" })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReturnHome}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40 sm:w-auto"
                  >
                    <LuArrowLeft className="h-4 w-4" />
                    <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                  </button>
                </div>
              )}

              {stateType === "error" && (
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  {orderId ? (
                    <button
                      type="button"
                      onClick={() => fetchEligibility(orderId)}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-8 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(87,16,32,0.28)] transition hover:-translate-y-0.5 sm:w-auto"
                    >
                      <LuRefreshCw className="h-4 w-4" />
                      <span>{t("paymentStep.tryAgain", { defaultValue: "Try Again" })}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={handleReturnHome}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40 sm:w-auto"
                  >
                    <LuArrowLeft className="h-4 w-4" />
                    <span>{t("paymentStep.button", { defaultValue: "Back to Home" })}</span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
