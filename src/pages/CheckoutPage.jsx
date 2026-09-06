import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LuCircleAlert,
  LuArrowRight,
  LuArrowLeft,
  LuLoaderCircle,
  LuShieldCheck,
} from "react-icons/lu";
import { useCart } from "../context/CartContext";
import { getStoreMenu } from "../services/menuService";
import { submitCheckoutStep1 } from "../services/checkoutService";
import CheckoutFormCard from "../components/CheckoutPageComponents/CheckoutFormCard";
import CheckoutOrderSummary from "../components/CheckoutPageComponents/CheckoutOrderSummary";
import CheckoutEmptyCart from "../components/CheckoutPageComponents/CheckoutEmptyCart";
import CheckoutScheduledConfirmation from "../components/CheckoutPageComponents/CheckoutScheduledConfirmation";

/** Format currency in Dutch EUR format */
function formatEur(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return "—";
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(Number(amount));
}

/** Today's date in Europe/Amsterdam timezone as YYYY-MM-DD */
function todayAmsterdam() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Check if date + time is at least 30 minutes in the future in Amsterdam */
function isSlotValid(date, time) {
  if (!date || !time) return false;
  const slotISO = `${date}T${time}`;
  const nowDate = new Date();
  nowDate.setMinutes(nowDate.getMinutes() + 30);
  const min = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .formatToParts(nowDate)
    .reduce((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  const minISO = `${min.year}-${min.month}-${min.day}T${min.hour}:${min.minute}`;
  return slotISO >= minISO;
}

export default function CheckoutPage({ navigateToSection }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const {
    cart,
    subtotal,
    clearCart,
    openCart,
    setOrderKind,
    setScheduleSlot,
    unavailableVariantIds = [],
    hasUnavailableItems = false,
    removeUnavailableItems,
    syncMenuAvailability,
  } = useCart();

  // Saved confirmation state for scheduled order (when response.next_step === "await_acceptance")
  const [scheduledConfirmation, setScheduledConfirmation] = useState(null);

  // Form State
  const [formData, setFormData] = useState(() => ({
    name: "",
    email: "",
    phone: "",
    address: "",
    postal_code: "",
    order_notes: "",
    order_kind: cart.order_kind || "immediate",
    requested_date: cart.requested_date || todayAmsterdam(),
    requested_time: cart.requested_time || "12:00",
  }));

  const [touched, setTouched] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync initial scheduled state if cart already had schedule details
  useEffect(() => {
    if (cart.order_kind) {
      setFormData(prev => ({
        ...prev,
        order_kind: cart.order_kind,
        ...(cart.requested_date ? { requested_date: cart.requested_date } : {}),
        ...(cart.requested_time ? { requested_time: cart.requested_time } : {}),
      }));
    }
  }, [cart.order_kind, cart.requested_date, cart.requested_time]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Verify availability on mount for saved location
  useEffect(() => {
    let locId = cart.location_id;
    if (!locId) {
      try {
        const saved =
          localStorage.getItem("mima_selected_location") ||
          localStorage.getItem("belqees_selected_location");
        if (saved) {
          const parsed = JSON.parse(saved);
          locId = parsed?.id;
        }
      } catch {
        /* ignore */
      }
    }
    if (locId && cart.items.length > 0) {
      getStoreMenu(locId, i18n.language)
        .then(data => {
          if (data?.categories) {
            syncMenuAvailability(data.categories);
          }
        })
        .catch(err => {
          console.warn("Could not validate cart items on checkout mount:", err);
        });
    }
  }, [cart.location_id, cart.items.length, i18n.language, syncMenuAvailability]);

  // Client-side validation errors
  const validationErrors = useMemo(() => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = t("checkout.validation.nameRequired", {
        defaultValue: "Please enter your full name",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = t("checkout.validation.emailRequired", {
        defaultValue: "Please enter your email address",
      });
    } else if (!emailRegex.test(formData.email.trim())) {
      errors.email = t("checkout.validation.emailInvalid", {
        defaultValue: "Please enter a valid email address",
      });
    }

    if (!formData.phone.trim()) {
      errors.phone = t("checkout.validation.phoneRequired", {
        defaultValue: "Please enter your phone number",
      });
    }

    if (!formData.address.trim()) {
      errors.address = t("checkout.validation.addressRequired", {
        defaultValue: "Please enter your street name and house number",
      });
    }

    if (!formData.postal_code.trim()) {
      errors.postal_code = t("checkout.validation.postalCodeRequired", {
        defaultValue: "Please enter a valid postal code",
      });
    }

    if (formData.order_kind === "scheduled") {
      if (!formData.requested_date) {
        errors.requested_date = t("checkout.validation.dateRequired", {
          defaultValue: "Please choose a delivery date",
        });
      }
      if (!formData.requested_time) {
        errors.requested_time = t("checkout.validation.timeRequired", {
          defaultValue: "Please choose a delivery time",
        });
      }
      if (
        formData.requested_date &&
        formData.requested_time &&
        !isSlotValid(formData.requested_date, formData.requested_time)
      ) {
        errors.slot = t("checkout.validation.slotInPast", {
          defaultValue:
            "Selected time must be at least 30 minutes from now (Europe/Amsterdam timezone)",
        });
      }
    }

    return errors;
  }, [formData, t]);

  const isValid = Object.keys(validationErrors).length === 0;

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setApiError("");
  };

  const handleBlur = e => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleOrderKindChange = kind => {
    setFormData(prev => ({ ...prev, order_kind: kind }));
    setOrderKind(kind);
    setApiError("");
    if (kind === "scheduled") {
      const dateToUse = formData.requested_date || todayAmsterdam();
      const timeToUse = formData.requested_time || "12:00";
      if (isSlotValid(dateToUse, timeToUse)) {
        setScheduleSlot(dateToUse, timeToUse);
      }
    }
  };

  const handleDateChange = date => {
    setFormData(prev => ({ ...prev, requested_date: date }));
    if (isSlotValid(date, formData.requested_time)) {
      setScheduleSlot(date, formData.requested_time);
    }
  };

  const handleTimeChange = time => {
    setFormData(prev => ({ ...prev, requested_time: time }));
    if (isSlotValid(formData.requested_date, time)) {
      setScheduleSlot(formData.requested_date, time);
    }
  };

  const handleSubmit = async e => {
    if (e && e.preventDefault) e.preventDefault();

    // Mark all fields as touched to trigger validation display
    setTouched({
      name: true,
      email: true,
      phone: true,
      address: true,
      postal_code: true,
      requested_date: true,
      requested_time: true,
    });

    if (!isValid) {
      const firstErrorKey = Object.keys(validationErrors)[0];
      const element = document.getElementById(`checkout-${firstErrorKey}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
      return;
    }

    if (cart.items.length === 0) {
      setApiError(
        t("checkout.emptyCartDesc", {
          defaultValue: "Your cart is empty. Please add items before checking out.",
        })
      );
      return;
    }

    if (hasUnavailableItems) {
      setApiError(
        t("cart.itemUnavailable", {
          defaultValue:
            "Some items in your cart are no longer available at this location. Please remove them to proceed.",
        })
      );
      return;
    }

    setIsSubmitting(true);
    setApiError("");

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        postal_code: formData.postal_code.trim(),
        order_notes: formData.order_notes.trim() || undefined,
        order_kind: formData.order_kind,
        ...(formData.order_kind === "scheduled"
          ? {
              requested_date: formData.requested_date,
              requested_time: formData.requested_time,
            }
          : {}),
        items: cart.items.map(item => ({
          product_id: item.product_id,
          variant_id: item.variant_id,
          quantity: item.quantity,
        })),
      };

      const response = await submitCheckoutStep1(payload);

      if (response?.next_step === "payment") {
        const orderId = response.order_id || response.order?.id;
        clearCart();
        navigate(`/checkout/pay?order_id=${encodeURIComponent(orderId)}`, {
          state: { order: response.order, orderId },
        });
      } else if (response?.next_step === "await_acceptance") {
        setScheduledConfirmation(response);
        clearCart();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        clearCart();
        navigate("/");
      }
    } catch (err) {
      if (err.errors && Array.isArray(err.errors) && err.errors.length > 0) {
        setApiError(err.errors.map(e => e.message).join(" • "));
      } else {
        setApiError(err.message || "Failed to submit checkout details. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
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

  // ── Render Scheduled Order Confirmation Screen ────────────────────────────
  if (scheduledConfirmation) {
    return (
      <CheckoutScheduledConfirmation
        scheduledConfirmation={scheduledConfirmation}
        formData={formData}
        formatEur={formatEur}
        handleReturnHome={handleReturnHome}
      />
    );
  }

  // ── Render Empty Cart State ────────────────────────────────────────────────
  if (cart.items.length === 0) {
    return (
      <CheckoutEmptyCart handleGoToMenu={handleGoToMenu} handleReturnHome={handleReturnHome} />
    );
  }

  // ── Main Checkout Step 1 View ──────────────────────────────────────────────
  const isScheduled = formData.order_kind === "scheduled";

  return (
    <main className="relative isolate overflow-hidden bg-(--color-background) py-8 text-(--color-text-main) sm:py-10">
      {/* Background Ambience */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_15%,rgba(234,140,37,0.1),transparent_32%),radial-gradient(circle_at_88%_85%,rgba(87,16,32,0.1),transparent_42%)]" />
        <div className="absolute inset-x-0 top-0 h-64 bg-linear-to-b from-(--color-component-background)/35 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Focused Checkout Header */}
        <header className="mb-6">
          <div className="flex items-center justify-between gap-4 border-b border-(--color-highlight)/12 pb-4">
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

            <div className="flex items-center gap-3 sm:gap-5">
              <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">
                <LuShieldCheck className="h-3.5 w-3.5" />
                <span>Secure Checkout</span>
              </div>
              <button
                type="button"
                onClick={handleGoToMenu}
                className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-(--color-highlight) transition hover:underline sm:text-sm"
              >
                <LuArrowLeft className="h-3.5 w-3.5" />
                <span>{t("checkout.exploreMenu", { defaultValue: "Return to Menu" })}</span>
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-(--color-highlight)/18 bg-(--color-background)/80 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
                <span>{t("checkout.step1Badge", { defaultValue: "Step 1 of 2" })}</span>
              </div>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-(--color-text-main) sm:text-2xl">
                {t("checkout.step1Title", { defaultValue: "Contact & Delivery Details" })}
              </h1>
            </div>
          </div>
        </header>

        {/* Global Server / Validation Alert */}
        {apiError && (
          <div
            id="checkout-error-banner"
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

        {/* Layout: Form on left, Summary Sidebar on right */}
        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr] xl:gap-8">
          {/* Step 1 Form — Unified Compact Card */}
          <form id="checkout-step1-form" onSubmit={handleSubmit} noValidate className="space-y-4">
            <CheckoutFormCard
              formData={formData}
              touched={touched}
              validationErrors={validationErrors}
              todayAmsterdamDate={todayAmsterdam()}
              handleInputChange={handleInputChange}
              handleBlur={handleBlur}
              handleOrderKindChange={handleOrderKindChange}
              handleDateChange={handleDateChange}
              handleTimeChange={handleTimeChange}
            />

            {/* Mobile Submit Button inside form */}
            <div className="block lg:hidden">
              <button
                id="checkout-submit-btn-mobile"
                type="submit"
                disabled={isSubmitting || hasUnavailableItems}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(87,16,32,0.28)] transition duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <LuLoaderCircle className="h-5 w-5 animate-spin" />
                    <span>
                      {t("checkout.submitting", { defaultValue: "Processing your order..." })}
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      {isScheduled
                        ? t("checkout.submitScheduled", { defaultValue: "Submit Scheduled Order" })
                        : t("checkout.submitImmediate", { defaultValue: "Proceed to Payment" })}
                    </span>
                    <LuArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right Column: Sticky Order Summary Sidebar */}
          <CheckoutOrderSummary
            cart={cart}
            subtotal={subtotal}
            formatEur={formatEur}
            isScheduled={isScheduled}
            isSubmitting={isSubmitting}
            openCart={openCart}
            handleSubmit={handleSubmit}
            unavailableVariantIds={unavailableVariantIds}
            hasUnavailableItems={hasUnavailableItems}
            removeUnavailableItems={removeUnavailableItems}
          />
        </div>
      </div>
    </main>
  );
}
