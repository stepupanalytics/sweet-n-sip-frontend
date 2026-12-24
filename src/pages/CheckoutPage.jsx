import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../translations/en";
import {
  LuCircleAlert,
  LuArrowRight,
  LuArrowLeft,
  LuLoaderCircle,
  LuShieldCheck,
  LuClock3,
} from "react-icons/lu";
import { useCart } from "../context/CartContext";
import { getStoreMenu } from "../services/menuService";
import {
  saveActiveCheckout,
  saveLookupEmail,
  submitCheckout,
} from "../services/checkoutService";
import { formatMoney } from "../utils/slotHelper";
import CheckoutFormCard from "../components/CheckoutPageComponents/CheckoutFormCard";
import CheckoutOrderSummary from "../components/CheckoutPageComponents/CheckoutOrderSummary";
import CheckoutEmptyCart from "../components/CheckoutPageComponents/CheckoutEmptyCart";
import ClosedNotice from "../components/Notices/ClosedNotice";
import PickupNotice from "../components/Notices/PickupNotice";
import RemovedAddonsNotice from "../components/Notices/RemovedAddonsNotice";
import { useStoreStatus } from "../hooks/useStoreStatus";
import { apiErrorMessage } from "../utils/apiErrorMessage";
import { MAX_PER_SKU, normalizeAddonIds } from "../utils/cartLine";

const PHONE_CHARACTERS = /^[\d\s()+-]+$/;

export default function CheckoutPage({ navigateToSection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isOpen: isStoreOpen, closedReason } = useStoreStatus();
  const {
    cart,
    subtotal,
    openCart,
    unavailableLineKeys = [],
    hasUnavailableItems = false,
    removeUnavailableItems,
    syncMenuAvailability,
  } = useCart();

  // Form State: contact details and vehicle number only. Orders are collected now, at the shop.
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    vehicle_number: "",
  });

  const [touched, setTouched] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Refetch the menu and flag cart lines whose SKU has sold out since it was added
  const revalidateCart = useCallback(() => {
    getStoreMenu()
      .then(data => syncMenuAvailability(data))
      .catch(err => {
        console.warn("Could not validate cart items against the menu:", err);
      });
  }, [syncMenuAvailability]);

  // Verify availability on mount
  useEffect(() => {
    if (cart.items.length > 0) {
      revalidateCart();
    }
  }, [cart.items.length, revalidateCart]);

  // Client-side validation matching backend CheckoutSchema
  const validationErrors = useMemo(() => {
    const errors = {};
    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      errors.name = t("checkout.validation.nameRequired", {
        defaultValue: "Please enter your full name",
      });
    } else if (trimmedName.length > 100) {
      errors.name = t("checkout.validation.nameTooLong", {
        defaultValue: "Name must be 100 characters or fewer",
      });
    }

    const trimmedEmail = formData.email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      errors.email = t("checkout.validation.emailRequired", {
        defaultValue: "Please enter your email address",
      });
    } else if (trimmedEmail.length > 254 || !emailRegex.test(trimmedEmail)) {
      errors.email = t("checkout.validation.emailInvalid", {
        defaultValue: "Please enter a valid email address",
      });
    }

    const trimmedPhone = formData.phone.trim();
    const phoneDigits = trimmedPhone.replace(/\D/g, "").length;
    if (!trimmedPhone) {
      errors.phone = t("checkout.validation.phoneRequired", {
        defaultValue: "Please enter your phone number",
      });
    } else if (
      trimmedPhone.length > 30 ||
      !PHONE_CHARACTERS.test(trimmedPhone) ||
      phoneDigits < 7 ||
      phoneDigits > 15
    ) {
      errors.phone = t("checkout.validation.phoneInvalid", {
        defaultValue: "Please enter a valid phone number (7 to 15 digits)",
      });
    }

    const normalizedVehicle = formData.vehicle_number.trim().replace(/\s+/g, " ");
    if (!normalizedVehicle) {
      errors.vehicle_number = t("checkout.validation.vehicleNumberRequired", {
        defaultValue: "Please enter your vehicle number",
      });
    } else if (normalizedVehicle.length > 12) {
      errors.vehicle_number = t("checkout.validation.vehicleNumberTooLong", {
        defaultValue: "Vehicle number must be 12 characters or fewer",
      });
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

  const handleSubmit = async e => {
    if (e && e.preventDefault) e.preventDefault();
    if (!isStoreOpen) return;

    setTouched({
      name: true,
      email: true,
      phone: true,
      vehicle_number: true,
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
            "Some items in your cart are no longer available. Please remove them to proceed.",
        })
      );
      return;
    }

    // A line is one SKU with one set of add-ons. Lines that match (same SKU, same add-ons in any
    // order) are merged, since checkout refuses them; a SKU can have 20 at most across its lines.
    const byLine = new Map();
    const perVariant = new Map();
    for (const item of cart.items) {
      if (!item.variant_id) continue;
      const addonIds = normalizeAddonIds(item.addon_variant_ids);
      const key = `${item.variant_id}::${addonIds.join(",")}`;
      const quantity = Number(item.quantity) || 1;
      const line = byLine.get(key) || { variant_id: item.variant_id, quantity: 0, addonIds };
      line.quantity += quantity;
      byLine.set(key, line);
      perVariant.set(item.variant_id, (perVariant.get(item.variant_id) || 0) + quantity);
    }
    const overLimit = cart.items.find(item => (perVariant.get(item.variant_id) || 0) > MAX_PER_SKU);
    if (overLimit) {
      setApiError(
        t("cart.max_quantity_named", {
          name: overLimit.title,
          max: MAX_PER_SKU,
          defaultValue:
            "You can order up to {{max}} of {{name}}, with or without extras. Please lower the quantity.",
        })
      );
      return;
    }

    setIsSubmitting(true);
    setApiError("");

    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        vehicle_number: formData.vehicle_number.trim().replace(/\s+/g, " ").toUpperCase(),
        items: Array.from(byLine.values()).map(({ variant_id, quantity, addonIds }) =>
          addonIds.length
            ? { variant_id, quantity, addon_variant_ids: addonIds }
            : { variant_id, quantity }
        ),
      };

      const response = await submitCheckout(payload);

      const checkoutSession = {
        cart_id: response.cart_id,
        client_secret: response.client_secret ?? null,
        payment_window_ends_at: response.payment_window_ends_at,
        customer: {
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          vehicle_number: payload.vehicle_number,
        },
        items: cart.items,
        subtotal,
      };

      saveActiveCheckout(checkoutSession);
      saveLookupEmail(payload.email);

      navigate(`/checkout/pay?cart_id=${encodeURIComponent(response.cart_id)}`, {
        state: { checkoutSession },
      });
    } catch (err) {
      if (
        String(err?.type || "").toLowerCase() === "not_allowed" ||
        err?.code === "insufficient_inventory" ||
        err?.data?.code === "insufficient_inventory"
      ) {
        revalidateCart();
      }
      setApiError(apiErrorMessage(err, t, "Failed to start checkout. Please try again."));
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
      navigate("/menu");
    }
  };

  if (cart.items.length === 0) {
    return (
      <CheckoutEmptyCart handleGoToMenu={handleGoToMenu} handleReturnHome={handleReturnHome} />
    );
  }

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
              className="flex cursor-pointer items-center overflow-hidden rounded-full transition hover:opacity-90"
              aria-label="Return to home"
            >
              <img
                src="/sns/logo.webp"
                alt="Sweet'N'Sip"
                className="h-16 w-16 scale-[1.12] rounded-full object-contain sm:h-20 sm:w-20"
              />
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
                {t("checkout.step1Title", { defaultValue: "Contact Details" })}
              </h1>
            </div>
          </div>
        </header>

        <PickupNotice className="mb-5 rounded-2xl sm:mb-6" />
        {!isStoreOpen && (
          <ClosedNotice reason={closedReason ?? "closed"} className="mb-5 sm:mb-6" />
        )}
        <RemovedAddonsNotice className="mb-5 sm:mb-6" />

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
        <div className="grid gap-5 sm:gap-6 lg:grid-cols-[1.25fr_0.75fr] lg:gap-y-4 xl:gap-x-8">
          <form id="checkout-step1-form" onSubmit={handleSubmit} noValidate className="space-y-4 lg:row-start-1">
            <CheckoutFormCard
              formData={formData}
              touched={touched}
              validationErrors={validationErrors}
              handleInputChange={handleInputChange}
              handleBlur={handleBlur}
            />

            {/* Mobile Submit Button inside form */}
            <div className="block lg:hidden pt-1 space-y-2.5">
              <button
                id="checkout-submit-btn-mobile"
                type="submit"
                disabled={isSubmitting || hasUnavailableItems || !isStoreOpen}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:translate-y-0"
              >
                {isSubmitting ? (
                  <>
                    <LuLoaderCircle className="h-5 w-5 animate-spin" />
                    <span>
                      {t("checkout.submitting", { defaultValue: "Preparing secure checkout..." })}
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      {t("checkout.submitImmediate", { defaultValue: "Proceed to Payment" })}
                    </span>
                    <LuArrowRight className="h-5 w-5" />
                  </>
                )}
              </button>

              {isSubmitting && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-950"
                >
                  <LuClock3 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <p className="m-0">
                    <strong className="font-semibold">Hold tight:</strong>{" "}
                    We&apos;re reserving your items and setting up secure payment. This can take a
                    few seconds — please don&apos;t refresh or press back.
                  </p>
                </div>
              )}
            </div>
          </form>

          {/* Right Column: Sticky Order Summary Sidebar */}
          <CheckoutOrderSummary
            cart={cart}
            subtotal={subtotal}
            formatEur={formatMoney}
            formData={{ ...formData, fulfillment_type: "pickup" }}
            isScheduled={false}
            isSubmitting={isSubmitting}
            isStoreOpen={isStoreOpen}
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
