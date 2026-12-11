import { useCallback, useEffect, useMemo, useState } from "react";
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
import { normalizeBuild } from "../utils/mealBuilder";
import {
  formatMoney,
  getStoreNow,
  OPENING_HOURS,
  toCalendarSlot,
  getMinSelectableDate,
  getAvailableTimeSlots,
  deriveOrderKind,
  isSlotValid,
} from "../utils/slotHelper";
import CheckoutFormCard from "../components/CheckoutPageComponents/CheckoutFormCard";
import CheckoutOrderSummary from "../components/CheckoutPageComponents/CheckoutOrderSummary";
import CheckoutEmptyCart from "../components/CheckoutPageComponents/CheckoutEmptyCart";
import CheckoutScheduledConfirmation from "../components/CheckoutPageComponents/CheckoutScheduledConfirmation";
import { apiErrorMessage } from "../utils/apiErrorMessage";

export default function CheckoutPage({ navigateToSection }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const {
    cart,
    subtotal,
    clearCart,
    openCart,
    setFulfillmentType,
    setScheduleSlot,
    setOrderNotes,
    unavailableLineKeys = [],
    hasUnavailableItems = false,
    removeUnavailableItems,
    syncMenuAvailability,
  } = useCart();

  // Saved confirmation state for scheduled order (when response.next_step === "await_acceptance")
  const [scheduledConfirmation, setScheduledConfirmation] = useState(null);

  // Selected Location Info for pickup display
  const [selectedLocationInfo, setSelectedLocationInfo] = useState(() => {
    try {
      const saved =
        localStorage.getItem("sns_selected_location") ||
        localStorage.getItem("belqees_selected_location");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const minSelectableDate = getMinSelectableDate();
  const initialDate = cart.requested_date || minSelectableDate;
  const initialSlots = getAvailableTimeSlots(initialDate);
  const initialTime = cart.requested_time || (initialSlots.length > 0 ? initialSlots[0] : OPENING_HOURS.open);

  // Form State
  const [formData, setFormData] = useState(() => ({
    name: "",
    email: "",
    phone: "",
    fulfillment_type: cart.fulfillment_type || "delivery",
    address: "",
    postal_code: "",
    order_notes: cart.order_notes || "",
    requested_date: initialDate,
    requested_time: initialTime,
    order_kind: deriveOrderKind(initialDate),
  }));

  const [touched, setTouched] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Available slots for current selected date in form
  const availableTimeSlots = useMemo(
    () => getAvailableTimeSlots(formData.requested_date),
    [formData.requested_date]
  );

  // Sync state if cart has existing schedule or fulfillment details
  useEffect(() => {
    if (cart.requested_date || cart.requested_time || cart.fulfillment_type) {
      setFormData(prev => {
        const date = cart.requested_date || prev.requested_date;
        const time = cart.requested_time || prev.requested_time;
        const fulfillment = cart.fulfillment_type || prev.fulfillment_type;
        return {
          ...prev,
          fulfillment_type: fulfillment,
          requested_date: date,
          requested_time: time,
          order_kind: deriveOrderKind(date),
          order_notes: cart.order_notes !== undefined ? cart.order_notes : prev.order_notes,
        };
      });
    }
  }, [cart.requested_date, cart.requested_time, cart.fulfillment_type, cart.order_notes]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Refetch the menu and flag cart lines (products or build choices) that are now unavailable
  const revalidateCart = useCallback(() => {
    let locId = cart.location_id;
    if (!locId) {
      try {
        const saved =
          localStorage.getItem("sns_selected_location") ||
          localStorage.getItem("belqees_selected_location");
        if (saved) {
          const parsed = JSON.parse(saved);
          locId = parsed?.id;
          setSelectedLocationInfo(parsed);
        }
      } catch {
        /* ignore */
      }
    }
    if (!locId) return;
    getStoreMenu(locId, i18n.language)
      .then(data => {
        if (data?.categories) {
          syncMenuAvailability(data);
        }
      })
      .catch(err => {
        console.warn("Could not validate cart items against the menu:", err);
      });
  }, [cart.location_id, i18n.language, syncMenuAvailability]);

  // Verify availability on mount for saved location
  useEffect(() => {
    if (cart.items.length > 0) {
      revalidateCart();
    }
  }, [cart.items.length, revalidateCart]);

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

    // Address and postal code are required ONLY for delivery
    if (formData.fulfillment_type === "delivery") {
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
    }

    // Date and time slot validation
    const { dateStr, isAfterClosing } = getStoreNow();
    if (!formData.requested_date) {
      errors.requested_date = t("checkout.validation.dateRequired", {
        defaultValue: "Please choose an order date",
      });
    } else if (formData.requested_date === dateStr && isAfterClosing) {
      errors.slot = t("checkout.validation.todayClosed", {
        ...OPENING_HOURS,
        defaultValue: "Tonight's last slot has gone. Choose another date.",
      });
    }

    if (!formData.requested_time) {
      errors.requested_time = t("checkout.validation.timeRequired", {
        defaultValue: "Please choose a 15-minute time slot",
      });
    } else if (
      formData.requested_date &&
      !isSlotValid(formData.requested_date, formData.requested_time)
    ) {
      errors.slot = t("checkout.validation.slotInPast", {
        ...OPENING_HOURS,
        defaultValue: "Choose a collection time between {{open}} and {{close}}.",
      });
    }

    return errors;
  }, [formData, t]);

  const isValid = Object.keys(validationErrors).length === 0;

  const handleInputChange = e => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === "order_notes") {
      setOrderNotes(value);
    }
    setApiError("");
  };

  const handleBlur = e => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
  };

  const handleFulfillmentTypeChange = fulfillmentType => {
    setFormData(prev => ({ ...prev, fulfillment_type: fulfillmentType }));
    setFulfillmentType(fulfillmentType);
    setApiError("");
  };

  const handleDateChange = date => {
    const slots = getAvailableTimeSlots(date);
    const newTime = slots.includes(formData.requested_time)
      ? formData.requested_time
      : slots.length > 0
        ? slots[0]
        : "";
    const kind = deriveOrderKind(date);

    setFormData(prev => ({
      ...prev,
      requested_date: date,
      requested_time: newTime,
      order_kind: kind,
    }));
    setScheduleSlot(date, newTime);
    setApiError("");
  };

  const handleTimeChange = time => {
    setFormData(prev => ({ ...prev, requested_time: time }));
    setScheduleSlot(formData.requested_date, time);
    setApiError("");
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
      const targetId =
        firstErrorKey === "slot" ? "checkout-requested_time" : `checkout-${firstErrorKey}`;
      const element = document.getElementById(targetId);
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
      const effectiveLocationId = cart.location_id || selectedLocationInfo?.id || "sloc_01";
      const derivedKind = deriveOrderKind(formData.requested_date);
      // The form picks a trading day; a slot after midnight is on the next calendar date.
      const slot = toCalendarSlot(formData.requested_date, formData.requested_time);

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        location_id: effectiveLocationId,
        fulfillment_type: formData.fulfillment_type,
        ...(formData.fulfillment_type === "delivery"
          ? {
              address: formData.address.trim(),
              postal_code: formData.postal_code.trim(),
            }
          : {}),
        order_notes: formData.order_notes?.trim() || undefined,
        order_kind: derivedKind,
        requested_date: slot.date,
        requested_time: slot.time,
        // Never send prices: the backend prices every line. `build` only on composed dishes.
        items: cart.items.map(item => {
          const build = normalizeBuild(item.build);
          return {
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
            ...(build ? { build } : {}),
          };
        }),
      };

      const response = await submitCheckoutStep1(payload);

      if (response?.next_step === "payment") {
        const orderId = response.order_id || response.order?.id;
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
      // "Currently unavailable" items: refetch the menu so the affected lines get flagged
      if (String(err?.type || "").toLowerCase() === "not_allowed") {
        revalidateCart();
      }
      setApiError(apiErrorMessage(err, t, "Failed to submit checkout details. Please try again."));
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
        formatEur={formatMoney}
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
    <main className="relative isolate overflow-hidden bg-(--color-background) py-6 sm:py-8 md:py-10 text-(--color-text-main)">
      {/* Background Ambience with brand palette */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_15%,rgba(201,109,83,0.1),transparent_32%),radial-gradient(circle_at_88%_85%,rgba(20,26,68,0.09),transparent_42%)]" />
        <div className="absolute inset-x-0 top-0 h-64 bg-linear-to-b from-(--color-component-background)/35 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-10">
        {/* Focused Checkout Header */}
        <header className="mb-5 sm:mb-6">
          <div className="flex items-center justify-between gap-3 border-b border-(--color-highlight)/12 pb-3.5 sm:pb-4">
            <button
              type="button"
              onClick={handleReturnHome}
              className="flex cursor-pointer items-center gap-2 sm:gap-2.5 transition hover:opacity-90"
              aria-label="Return to home"
            >
              <img
                src="/sns/logo.webp"
                alt="Sweet'N'Sip"
                className="h-8 sm:h-9 w-auto object-contain"
              />
              <span className="text-base font-bold tracking-tight text-(--color-text-main) sm:text-lg">
                Sweet'N'Sip
              </span>
            </button>

            <div className="flex items-center gap-2.5 sm:gap-4">
              <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-(--color-highlight)/20 bg-(--color-highlight)/8 px-3 py-1 text-xs font-semibold text-(--color-highlight)">
                <LuShieldCheck className="h-3.5 w-3.5" />
                <span>Secure Checkout</span>
              </div>
              <button
                type="button"
                onClick={handleGoToMenu}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-(--color-highlight) transition hover:underline sm:text-sm"
              >
                <LuArrowLeft className="h-3.5 w-3.5" />
                <span>{t("checkout.exploreMenu", { defaultValue: "Return to Menu" })}</span>
              </button>
            </div>
          </div>

          <div className="mt-3.5 sm:mt-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-(--color-highlight)/18 bg-(--color-background)/80 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
                <span>{t("checkout.step1Badge", { defaultValue: "Step 1 of 2" })}</span>
              </div>
              <h1 className="mt-1 text-lg font-bold tracking-tight text-(--color-text-main) sm:text-xl md:text-2xl">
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
            className="mb-5 sm:mb-6 flex items-start gap-3 rounded-2xl border border-red-500/25 bg-red-500/10 p-3.5 text-xs sm:text-sm text-red-800 shadow-xs"
          >
            <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div className="flex-1">
              <strong className="font-semibold">Notice: </strong>
              <span>{apiError}</span>
            </div>
          </div>
        )}

        {/* Layout: Form on left, Summary Sidebar on right */}
        <div className="grid gap-5 sm:gap-6 lg:grid-cols-[1.25fr_0.75fr] xl:gap-8">
          {/* Step 1 Form — Unified Compact Card */}
          <form id="checkout-step1-form" onSubmit={handleSubmit} noValidate className="space-y-4">
            <CheckoutFormCard
              formData={formData}
              touched={touched}
              validationErrors={validationErrors}
              minSelectableDate={minSelectableDate}
              availableTimeSlots={availableTimeSlots}
              selectedLocationInfo={selectedLocationInfo}
              handleInputChange={handleInputChange}
              handleBlur={handleBlur}
              handleFulfillmentTypeChange={handleFulfillmentTypeChange}
              handleDateChange={handleDateChange}
              handleTimeChange={handleTimeChange}
            />

            {/* Mobile Submit Button inside form */}
            <div className="block lg:hidden pt-1">
              <button
                id="checkout-submit-btn-mobile"
                type="submit"
                disabled={isSubmitting || hasUnavailableItems}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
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
            formatEur={formatMoney}
            formData={formData}
            isScheduled={isScheduled}
            isSubmitting={isSubmitting}
            openCart={openCart}
            handleSubmit={handleSubmit}
            unavailableLineKeys={unavailableLineKeys}
            hasUnavailableItems={hasUnavailableItems}
            removeUnavailableItems={removeUnavailableItems}
          />
        </div>
      </div>
    </main>
  );
}
