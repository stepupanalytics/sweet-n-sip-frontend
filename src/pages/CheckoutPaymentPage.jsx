import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "../translations/en";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import {
  LuArrowLeft,
  LuCircleAlert,
  LuClock3,
  LuCreditCard,
  LuLoaderCircle,
  LuShieldCheck,
} from "react-icons/lu";
import { useCart } from "../context/CartContext";
import {
  clearActiveCheckout,
  completeCart,
  getCart,
  loadActiveCheckout,
  saveLookupEmail,
} from "../services/checkoutService";
import { formatMoney } from "../utils/slotHelper";
import { trackPurchase } from "../utils/analytics";
import PaymentHeader from "../components/CheckoutPaymentPageComponents/PaymentHeader";
import PaymentDetailsCard from "../components/CheckoutPaymentPageComponents/PaymentDetailsCard";
import PageLoader from "../components/Loader/PageLoader";
import PickupNotice from "../components/Notices/PickupNotice";
import { apiErrorMessage } from "../utils/apiErrorMessage";

const STRIPE_PUBLISHABLE_KEY = (import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "").trim();
const stripePromise = STRIPE_PUBLISHABLE_KEY ? loadStripe(STRIPE_PUBLISHABLE_KEY) : null;

// Without a default, Stripe picks the country from the visitor's IP address.
const PAYMENT_ELEMENT_OPTIONS = {
  layout: "tabs",
  defaultValues: { billingDetails: { address: { country: "GB" } } },
};

function formatCountdown(remainingMs) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function StripePaymentForm({ totalAmount, isExpired, onCompleteCart, onError }) {
  const { t } = useTranslation();
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);
  const [formReady, setFormReady] = useState(false);
  const [formLoadFailed, setFormLoadFailed] = useState(false);
  const canPay = Boolean(stripe && elements && formReady && !formLoadFailed && !submitting && !isExpired);

  const handlePaySubmit = async e => {
    e.preventDefault();
    if (!canPay) return;

    setSubmitting(true);
    onError(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.href,
        },
        redirect: "if_required",
      });

      if (error) {
        onError(error.message || "Your payment could not be processed. Please try another card.");
        setSubmitting(false);
        return;
      }

      if (paymentIntent?.status === "succeeded") {
        await onCompleteCart({ paymentSucceeded: true });
      } else if (
        paymentIntent?.status === "requires_capture" ||
        paymentIntent?.status === "processing"
      ) {
        onError("Your payment is still processing. Please wait a moment.");
        setSubmitting(false);
      } else {
        onError("Payment was not completed. Please try again.");
        setSubmitting(false);
      }
    } catch (err) {
      onError(apiErrorMessage(err, t, "Payment failed. Please try again."));
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handlePaySubmit} className="mt-5 space-y-4">
      <div className="rounded-2xl border border-(--color-highlight)/15 bg-white p-3.5 sm:p-4">
        <PaymentElement
          options={PAYMENT_ELEMENT_OPTIONS}
          onReady={() => setFormReady(true)}
          onLoadError={({ error }) => {
            console.error("Stripe card form failed to load:", error);
            setFormLoadFailed(true);
          }}
        />
      </div>

      {formLoadFailed && (
        // Stripe also refuses to load the form for a payment that has already succeeded.
        <p role="alert" className="m-0 text-xs leading-relaxed text-red-800 sm:text-sm">
          {t("paymentStep.formLoadFailed", {
            defaultValue:
              "The card form couldn't load. If you've already paid, don't pay again: check Track Order first. Otherwise, go back to checkout and try again.",
          })}
        </p>
      )}

      <button
        id="checkout-pay-submit-btn"
        type="submit"
        disabled={!canPay}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:translate-y-0"
      >
        {submitting ? (
          <>
            <LuLoaderCircle className="h-5 w-5 animate-spin" />
            <span>{t("paymentStep.processing", { defaultValue: "Confirming your payment..." })}</span>
          </>
        ) : (
          <>
            <LuCreditCard className="h-5 w-5" />
            <span>
              {totalAmount > 0
                ? t("paymentStep.payButton", {
                    amount: formatMoney(totalAmount),
                    defaultValue: `Pay ${formatMoney(totalAmount)} & Place Order`,
                  })
                : t("paymentStep.payButtonGeneric", {
                    defaultValue: "Pay & Place Order",
                  })}
            </span>
          </>
        )}
      </button>

      {submitting ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs leading-relaxed text-amber-950"
        >
          <LuClock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="m-0">
            <strong className="font-semibold">Please stay on this page:</strong>{" "}
            Your bank may take a few seconds to confirm the payment. Don&apos;t refresh, close this
            tab, or press Pay again â€” you&apos;ll only be charged once.
          </p>
        </div>
      ) : (
        <p className="m-0 flex items-center justify-center gap-1.5 text-[0.72rem] text-(--color-text-main)/55">
          <LuShieldCheck className="h-3.5 w-3.5 shrink-0 text-(--color-highlight)/70" />
          <span>
            {t("paymentStep.stripeSecurityNote", {
              defaultValue: "Encrypted and processed securely by Stripe.",
            })}
          </span>
        </p>
      )}
    </form>
  );
}

export default function CheckoutPaymentPage({ navigateToSection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { clearCart } = useCart();

  const cartIdFromQuery = searchParams.get("cart_id") || "";
  const savedSession = useMemo(
    () => location.state?.checkoutSession || loadActiveCheckout(cartIdFromQuery),
    [cartIdFromQuery, location.state]
  );
  const cartId = cartIdFromQuery || savedSession?.cart_id || "";

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(Boolean(cartId));
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const handledRedirectRef = useRef(false);

  const clientSecret =
    savedSession?.client_secret ||
    searchParams.get("payment_intent_client_secret") ||
    null;
  const paymentWindowEndsAt = savedSession?.payment_window_ends_at || null;
  const endsAtMs = paymentWindowEndsAt ? new Date(paymentWindowEndsAt).getTime() : null;
  const remainingMs = endsAtMs !== null ? Math.max(0, endsAtMs - nowMs) : null;
  const isExpired = remainingMs !== null && remainingMs <= 0;

  // Countdown tick every second while window is open
  useEffect(() => {
    if (!endsAtMs || endsAtMs <= Date.now()) return undefined;
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [endsAtMs]);

  const fallbackEmail = cart?.email || savedSession?.customer?.email || "";

  const finalizeOrder = useCallback(async ({ paymentSucceeded = false } = {}) => {
    if (!cartId) return;
    setSubmitting(true);
    setApiError(null);

    const maxAttempts = paymentSucceeded ? 3 : 1;
    let lastError = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        const response = await completeCart(cartId);

        if (response?.type === "order" && response?.order?.id) {
          const email = response.order.email || fallbackEmail;
          if (email) saveLookupEmail(email);
          trackPurchase({
            cartId,
            value: response.order.total ?? savedSession?.subtotal,
            items: savedSession?.items || response.order.items,
          });
          clearCart();
          clearActiveCheckout();

          navigate("/track-order", {
            replace: true,
            state: { orderId: response.order.id, justPaid: true },
          });
          return;
        }

        lastError = new Error(
          response?.error?.message ||
            t("paymentStep.completeFailed", {
              defaultValue: "Could not complete your order. Please try again.",
            })
        );
      } catch (err) {
        lastError = err;
      }

      if (attempt < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }

    if (paymentSucceeded) {
      // Customer has paid: never show the card form again; let order lookup confirm via webhook.
      if (fallbackEmail) saveLookupEmail(fallbackEmail);
      trackPurchase({ cartId, value: savedSession?.subtotal, items: savedSession?.items });
      clearCart();
      clearActiveCheckout();
      navigate("/track-order", {
        replace: true,
        state: { justPaid: true },
      });
      return;
    }

    setApiError(apiErrorMessage(lastError, t, "Could not complete your order. Please try again."));
    setSubmitting(false);
  }, [cartId, clearCart, fallbackEmail, navigate, savedSession, t]);

  useEffect(() => {
    if (!cartId) {
      return undefined;
    }

    let active = true;

    getCart(cartId)
      .then(data => {
        if (!active) return;
        const loadedCart = data?.cart || null;
        setCart(loadedCart);
        setApiError(null);

        // Handle return from a Stripe redirect (e.g. 3DS)
        const redirectStatus = searchParams.get("redirect_status");
        if (redirectStatus === "succeeded" && !handledRedirectRef.current) {
          handledRedirectRef.current = true;
          finalizeOrder({ paymentSucceeded: true });
        } else if (redirectStatus === "failed") {
          setApiError(
            t("paymentStep.redirectFailed", {
              defaultValue: "Your payment did not go through. Please try another card.",
            })
          );
        }
      })
      .catch(err => {
        if (!active) return;
        setApiError(
          apiErrorMessage(
            err,
            t,
            "Could not load your checkout session. Please return to checkout and try again."
          )
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cartId, finalizeOrder, searchParams, t]);

  const handleReturnHome = () => {
    if (navigateToSection) {
      navigateToSection("home");
    } else {
      navigate("/");
    }
  };

  const handleBackToCheckout = () => {
    navigate("/checkout");
  };

  const isStripe = typeof clientSecret === "string" && clientSecret.length > 0;
  const elementsOptions = useMemo(
    () =>
      isStripe
        ? {
            clientSecret,
            appearance: {
              theme: "stripe",
              variables: {
                colorPrimary: "#141a44",
                colorBackground: "#ffffff",
                colorText: "#141a44",
                colorDanger: "#dc2626",
                borderRadius: "12px",
                spacingUnit: "4px",
              },
            },
          }
        : null,
    [clientSecret, isStripe]
  );

  if (loading && !cart && !savedSession) {
    return <PageLoader />;
  }

  const totalAmount =
    cart?.total !== undefined && cart?.total !== null
      ? Number(cart.total)
      : Number(savedSession?.subtotal ?? 0);

  const stripeMisconfigured = isStripe && !stripePromise;

  let stateType = "payable";
  if (!cartId || (!cart && !savedSession && apiError)) {
    stateType = "error";
  } else if (cart?.completed_at) {
    stateType = "completed";
  } else if (isExpired) {
    stateType = "expired";
  }

  return (
    <main className="relative isolate min-h-[85vh] overflow-clip bg-(--color-background) py-8 sm:py-12 md:py-14 text-(--color-text-main)">
      {/* Background Ambience */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(201,109,83,0.12),transparent_35%),radial-gradient(circle_at_80%_80%,rgba(20,26,68,0.1),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-(--color-component-background)/45 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-6xl px-3 sm:px-6 lg:px-8">
        {/* Header Navigation */}
        <header className="mb-5 sm:mb-6 flex items-center justify-between gap-3 border-b border-(--color-highlight)/12 pb-3.5 sm:pb-4">
          <button
            type="button"
            onClick={handleReturnHome}
            className="flex shrink-0 cursor-pointer items-center overflow-hidden rounded-full transition hover:opacity-90"
            aria-label="Return to home"
          >
            <img
              src="/sns/logo.webp"
              alt="Sweet'N'Sip"
              className="h-16 w-16 scale-[1.12] rounded-full object-contain sm:h-20 sm:w-20"
            />
          </button>
          <button
            type="button"
            onClick={handleBackToCheckout}
            className="inline-flex min-w-0 cursor-pointer items-center gap-1 text-right text-xs font-semibold text-(--color-highlight) transition hover:underline sm:text-sm"
          >
            <LuArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span>{t("paymentStep.backToCheckout", { defaultValue: "Edit Details" })}</span>
          </button>
        </header>

        <PickupNotice className="mb-5 rounded-2xl sm:mb-6" />

        {/* Global API / Card Error Alert */}
        {apiError && stateType !== "error" && (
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

        {stateType === "error" ? (
          <div className="mx-auto max-w-xl rounded-3xl sm:rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-6 sm:p-10 text-center shadow-[0_24px_48px_rgba(20,26,68,0.09)] backdrop-blur-md">
            <PaymentHeader stateType="error" errorMessage={apiError} />
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleBackToCheckout}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3 text-sm font-bold text-(--color-background) transition hover:opacity-95"
              >
                <LuArrowLeft className="h-4 w-4" />
                <span>{t("paymentStep.returnCheckout", { defaultValue: "Back to Checkout" })}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:gap-7 items-start">
            {/* Left Column: Payment Form & Countdown */}
            <div className="flex min-w-0 flex-col gap-4">
              <div className="rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-5 sm:p-6 shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md">
                {remainingMs !== null && stateType === "payable" && (
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-(--color-highlight)/10 pb-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-(--color-highlight)/20 bg-(--color-component-background)/50 px-3 py-1 text-xs font-bold tabular-nums text-(--color-highlight)">
                      <LuClock3 className="h-3.5 w-3.5" />
                      <span>
                        {t("paymentStep.windowRemaining", {
                          time: formatCountdown(remainingMs),
                          defaultValue: `Items reserved for ${formatCountdown(remainingMs)}`,
                        })}
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold text-(--color-text-main)/60">
                      <LuShieldCheck className="h-3.5 w-3.5 text-(--color-highlight)/75" />
                      <span>Secure SSL checkout</span>
                    </span>
                  </div>
                )}

                <PaymentHeader
                  stateType={stateType}
                  isStripe={isStripe}
                  errorMessage={apiError}
                />

                {stateType === "payable" && (
                  <>
                    {isStripe ? (
                      stripeMisconfigured ? (
                        <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-900">
                          <strong className="font-semibold">Stripe key missing: </strong>
                          Set <code>VITE_STRIPE_PUBLISHABLE_KEY</code> in <code>.env.local</code>{" "}
                          and restart Vite to render the card form.
                        </div>
                      ) : (
                        <Elements stripe={stripePromise} options={elementsOptions}>
                          <StripePaymentForm
                            totalAmount={totalAmount}
                            isExpired={isExpired}
                            onCompleteCart={finalizeOrder}
                            onError={setApiError}
                          />
                        </Elements>
                      )
                    ) : (
                      <div className="mt-6 space-y-2.5 sm:space-y-3">
                        <button
                          id="checkout-pay-submit-btn"
                          type="button"
                          onClick={finalizeOrder}
                          disabled={submitting || isExpired}
                          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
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
                                {totalAmount > 0
                                  ? t("paymentStep.payButton", {
                                      amount: formatMoney(totalAmount),
                                      defaultValue: `Pay ${formatMoney(totalAmount)} & Place Order`,
                                    })
                                  : t("paymentStep.payButtonGeneric", {
                                      defaultValue: "Confirm Payment & Place Order",
                                    })}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </>
                )}

                {stateType === "expired" && (
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={handleBackToCheckout}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5"
                    >
                      <LuArrowLeft className="h-4 w-4" />
                      <span>
                        {t("paymentStep.restartCheckout", {
                          defaultValue: "Restart Checkout",
                        })}
                      </span>
                    </button>
                  </div>
                )}

                {stateType === "completed" && (
                  <div className="mt-6">
                    <button
                      type="button"
                      onClick={finalizeOrder}
                      disabled={submitting}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm sm:text-base font-bold text-(--color-background) transition hover:opacity-95"
                    >
                      <span>
                        {t("paymentStep.viewOrder", { defaultValue: "View Your Order" })}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {stateType === "payable" && !isStripe && (
                <div className="flex items-start gap-3 rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/35 p-3.5 sm:p-4 text-xs text-(--color-text-main)/80">
                  <LuShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-(--color-highlight)" />
                  <div>
                    <p className="m-0 font-semibold text-(--color-highlight)">
                      {t("paymentStep.demoNoticeTitle", { defaultValue: "Test Payment Mode" })}
                    </p>
                    <p className="m-0 mt-0.5 leading-relaxed text-(--color-text-main)/75">
                      {t("paymentStep.demoNotice", {
                        defaultValue:
                          "Stripe is not enabled on this store region yet. Confirming uses Medusa's test provider to place the order directly.",
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Sticky Order & Customer Details Summary */}
            <div className="w-full min-w-0 lg:sticky lg:top-6">
              <PaymentDetailsCard
                cart={cart}
                checkoutSession={savedSession}
                onEditDetails={handleBackToCheckout}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
