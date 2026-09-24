import { useCallback, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useTranslation } from "react-i18next";
import {
  LuShoppingCart,
  LuX,
  LuTrash2,
  LuMinus,
  LuPlus,
  LuShoppingBag,
  LuArrowRight,
  LuInfo,
  LuCalendarDays,
  LuClock3,
  LuCircleAlert,
  LuSparkles,
  LuFlame,
  LuScale,
} from "react-icons/lu";
import {
  formatEUR,
  getAmsterdamNow,
  getMinSelectableDate,
  getAvailableTimeSlots,
  deriveOrderKind,
  isSlotValid,
} from "../../utils/slotHelper";
import { calculateCartNutrition } from "../../utils/mima-menu";
import { getCartLineKey } from "../../utils/cartLine";
import CartItemBaseSubtitle from "./CartItemName";

// ── Quantity stepper ───────────────────────────────────────────────────────

function QuantityStepper({ item, isUnavailable = false }) {
  const { updateQuantity, removeFromCart } = useCart();

  function change(delta) {
    if (delta > 0 && isUnavailable) return;
    const newQty = item.quantity + delta;
    const lineKey = getCartLineKey(item);
    if (newQty <= 0) {
      removeFromCart(lineKey);
    } else {
      updateQuantity(lineKey, newQty);
    }
  }

  const stepperId = getCartLineKey(item);

  return (
    <div className="flex items-center overflow-hidden rounded-lg border-[1.5px] border-(--color-highlight)/20 bg-(--color-component-background)">
      <button
        id={`cart-decrease-${stepperId}`}
        aria-label="Decrease quantity"
        onClick={() => change(-1)}
        className="flex h-8 w-8 cursor-pointer items-center justify-center text-(--color-highlight) transition hover:bg-(--color-highlight)/10"
      >
        {item.quantity === 1 ? (
          <LuTrash2 className="h-3.5 w-3.5" />
        ) : (
          <LuMinus className="h-3.5 w-3.5" />
        )}
      </button>
      <span className="min-w-[1.75rem] border-x-[1.5px] border-(--color-highlight)/15 text-center text-sm font-bold leading-8 text-(--color-text-main)">
        {item.quantity}
      </span>
      <button
        id={`cart-increase-${stepperId}`}
        aria-label="Increase quantity"
        disabled={isUnavailable}
        onClick={() => change(1)}
        className="flex h-8 w-8 cursor-pointer items-center justify-center text-(--color-highlight) transition hover:bg-(--color-highlight)/10 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <LuPlus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ── Schedule / Slot Panel ──────────────────────────────────────────────────

function SchedulePanel({ cart }) {
  const { setScheduleSlot } = useCart();
  const { t } = useTranslation();

  const minDate = getMinSelectableDate();
  const currentDate = cart.requested_date || minDate;
  const availableSlots = useMemo(() => getAvailableTimeSlots(currentDate), [currentDate]);
  const isOrderToday = deriveOrderKind(currentDate) === "today";
  const { isAfterClosing } = getAmsterdamNow();

  // Handle Date Selection
  const handleDateChange = newDate => {
    const slots = getAvailableTimeSlots(newDate);
    const firstSlot =
      slots.length > 0
        ? slots.includes(cart.requested_time)
          ? cart.requested_time
          : slots[0]
        : "";
    setScheduleSlot(newDate, firstSlot);
  };

  // Handle Time Selection
  const handleTimeChange = newTime => {
    setScheduleSlot(currentDate, newTime);
  };

  const hasValidSlot = isSlotValid(currentDate, cart.requested_time);

  return (
    <div className="rounded-2xl border-[1.5px] border-(--color-highlight)/15 bg-(--color-background)/80 p-3.5 shadow-xs">
      {/* Timing Header & Derived Badge */}
      <div className="flex items-center justify-between gap-2 border-b border-(--color-highlight)/10 pb-2.5">
        <div className="flex items-center gap-1.5">
          <LuClock3 className="h-4 w-4 text-(--color-highlight)" />
          <span className="text-xs font-bold uppercase tracking-wider text-(--color-text-main)">
            {t("cart.orderTiming", { defaultValue: "Order Timing" })}
          </span>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider ${
            isOrderToday
              ? "border border-emerald-600/30 bg-emerald-500/12 text-emerald-800"
              : "border border-(--color-mima-terracotta)/30 bg-(--color-mima-terracotta)/12 text-(--color-mima-terracotta-dark)"
          }`}
        >
          <LuSparkles className="h-3 w-3" />
          {isOrderToday
            ? t("cart.today", { defaultValue: "Today" })
            : t("cart.scheduledOrder", { defaultValue: "Scheduled" })}
        </span>
      </div>

      {/* Date & 15-Minute Slot Pickers */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {/* Date Input */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="cart-date-input"
            className="flex items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-wide text-(--color-text-main)/65"
          >
            <LuCalendarDays className="h-3 w-3 text-(--color-highlight)" />
            {t("cart.date", { defaultValue: "Date" })}
          </label>
          <input
            id="cart-date-input"
            type="date"
            min={minDate}
            value={currentDate}
            onChange={e => handleDateChange(e.target.value)}
            className="w-full rounded-lg border border-(--color-highlight)/20 bg-(--color-component-background)/30 px-2 py-1.5 text-xs font-medium text-(--color-text-main) outline-none transition focus:border-(--color-highlight) focus:bg-(--color-background)"
          />
        </div>

        {/* 15-Minute Time Slot Dropdown */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor="cart-time-select"
            className="flex items-center gap-1 text-[0.68rem] font-semibold uppercase tracking-wide text-(--color-text-main)/65"
          >
            <LuClock3 className="h-3 w-3 text-(--color-highlight)" />
            {t("cart.time", { defaultValue: "Time Slot" })}
          </label>
          <select
            id="cart-time-select"
            value={cart.requested_time || (availableSlots[0] ?? "")}
            onChange={e => handleTimeChange(e.target.value)}
            disabled={availableSlots.length === 0}
            className="w-full rounded-lg border border-(--color-highlight)/20 bg-(--color-component-background)/30 px-2 py-1.5 text-xs font-medium text-(--color-text-main) outline-none transition focus:border-(--color-highlight) focus:bg-(--color-background) disabled:cursor-not-allowed disabled:opacity-50"
          >
            {availableSlots.length === 0 ? (
              <option value="">{t("cart.closedAfter2130", { defaultValue: "Closed" })}</option>
            ) : (
              availableSlots.map(slot => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* Warnings & Help Notices */}
      {isOrderToday && isAfterClosing && (
        <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-amber-500/25 bg-amber-500/10 p-2 text-[0.72rem] text-amber-800 dark:text-amber-300">
          <LuCircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>
            {t("cart.closedAfter2130", {
              defaultValue:
                "Today is no longer available after 21:30 Amsterdam. Please select a future date.",
            })}
          </span>
        </div>
      )}

      {!hasValidSlot && availableSlots.length > 0 && (
        <p className="mt-2 text-[0.7rem] text-red-600">
          {t("cart.slot_in_past", {
            defaultValue:
              "Please choose a 15-minute slot between 11:30 and 21:30 (Amsterdam time).",
          })}
        </p>
      )}
    </div>
  );
}

// ── Floating cart button ───────────────────────────────────────────────────

function FloatingCartBtn() {
  const { itemCount, openCart } = useCart();
  return (
    <button
      id="floating-cart-btn"
      type="button"
      aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} items` : ""}`}
      onClick={openCart}
      className="fixed bottom-6 right-6 z-70 flex cursor-pointer items-center gap-2 rounded-full border-none bg-(--color-highlight) px-5 py-4 text-(--color-background) shadow-[0_8px_28px_rgba(27,56,43,0.35),0_2px_8px_rgba(27,56,43,0.18)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(27,56,43,0.45)]"
    >
      <LuShoppingCart className="h-6 w-6 shrink-0" />
      {itemCount > 0 && (
        <span
          aria-hidden="true"
          className="flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-(--color-background) px-1.5 text-xs font-extrabold leading-none text-(--color-highlight)"
        >
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </button>
  );
}

// ── Main Drawer ────────────────────────────────────────────────────────────

export default function CartDrawer() {
  const {
    cart,
    subtotal,
    isOpen,
    closeCart,
    unavailableVariantIds = [],
    hasUnavailableItems = false,
    removeUnavailableItems,
  } = useCart();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const overlayRef = useRef(null);

  // Close on Escape
  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape" && isOpen) closeCart();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, closeCart]);

  // Lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const items = cart.items;

  // Total nutritional values of items in cart (safely ignores non-mima items)
  const nutritionSummary = useMemo(() => calculateCartNutrition(items || []), [items]);

  const handleOverlayClick = useCallback(
    e => {
      if (e.target === overlayRef.current) closeCart();
    },
    [closeCart]
  );

  return (
    <>
      {/* Floating cart button — fixed bottom-right */}
      <FloatingCartBtn />

      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={handleOverlayClick}
        aria-hidden="true"
        className={`fixed inset-0 z-80 bg-(--color-text-main)/50 backdrop-blur-xs transition-opacity duration-300 ${
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Drawer panel */}
      <aside
        id="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={t("cart.title", { defaultValue: "Your cart" })}
        className={`fixed bottom-0 right-0 top-0 z-90 flex w-full max-w-[420px] flex-col bg-(--color-background) shadow-[-8px_0_32px_rgba(27,56,43,0.15)] transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-(--color-highlight)/12 bg-(--color-component-background) px-5 py-4">
          <h2 className="m-0 text-lg font-bold tracking-tight text-(--color-text-main)">
            {t("cart.title", { defaultValue: "Your cart" })}
          </h2>
          <button
            id="cart-close-btn"
            type="button"
            aria-label="Close cart"
            onClick={closeCart}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-(--color-text-main) transition hover:bg-(--color-highlight)/8 hover:text-(--color-highlight)"
          >
            <LuX className="h-5 w-5" />
          </button>
        </div>

        {/* Unavailable items alert banner */}
        {hasUnavailableItems && (
          <div
            id="cart-unavailable-banner"
            role="alert"
            className="mx-4 mt-3 flex flex-col gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300"
          >
            <div className="flex items-start gap-2">
              <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p className="m-0 font-medium leading-relaxed">
                {t("cart.itemUnavailable", {
                  defaultValue: "Some items in your cart are no longer available at this location",
                })}
              </p>
            </div>
            <button
              type="button"
              id="cart-remove-unavailable-btn"
              onClick={removeUnavailableItems}
              className="w-full cursor-pointer rounded-lg bg-amber-600 px-3 py-1.5 text-center text-xs font-semibold text-white shadow-xs transition hover:bg-amber-700"
            >
              {t("cart.removeUnavailable", {
                defaultValue: "Remove unavailable items",
              })}
            </button>
          </div>
        )}

        {/* Body — item list or empty state */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 px-6 py-10 text-center">
              <LuShoppingBag className="h-14 w-14 text-(--color-highlight)/30" />
              <p className="m-0 font-semibold text-(--color-text-main)">
                {t("cart.empty", { defaultValue: "Your cart is empty" })}
              </p>
              <p className="m-0 text-sm text-(--color-text-main)/60">
                {t("cart.empty_sub", { defaultValue: "Add items from the menu to get started." })}
              </p>
            </div>
          ) : (
            <ul className="m-0 list-none p-0 py-2" aria-label="Cart items">
              {items.map(item => {
                const isUnavailable = unavailableVariantIds.includes(item.variant_id);
                return (
                  <li
                    key={getCartLineKey(item)}
                    data-variant-id={item.variant_id}
                    data-available={!isUnavailable}
                    className={`flex items-center gap-3 border-b border-(--color-highlight)/7 px-5 py-3 transition hover:bg-(--color-highlight)/3 ${
                      isUnavailable ? "bg-amber-500/5" : ""
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="m-0 truncate text-sm font-semibold text-(--color-text-main)">
                          {item.title}
                        </p>
                        {isUnavailable && (
                          <span
                            data-testid="cart-item-unavailable-badge"
                            className="inline-flex shrink-0 items-center rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.2 text-[0.65rem] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400"
                          >
                            {t("dish.unavailable", { defaultValue: "Unavailable" })}
                          </span>
                        )}
                      </div>
                      <CartItemBaseSubtitle item={item} />
                      <p className="m-0 text-xs text-(--color-text-main)/60">
                        {formatEUR(item.unit_price)} {t("cart.per_unit", { defaultValue: "each" })}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <QuantityStepper item={item} isUnavailable={isUnavailable} />
                      {/* Line subtotal */}
                      <p className="m-0 text-sm font-bold text-(--color-highlight)">
                        {formatEUR(item.unit_price * item.quantity)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer — only shown when there are items */}
        {items.length > 0 && (
          <div className="flex shrink-0 flex-col gap-3 border-t border-(--color-highlight)/12 bg-(--color-component-background) px-5 py-4">
            {/* Schedule Slot Panel */}
            <SchedulePanel cart={cart} />

            {/* Total Nutrition Summary in Cart Drawer */}
            {nutritionSummary.hasData && (
              <div className="rounded-xl border border-(--color-highlight)/15 bg-(--color-background)/70 p-2.5 sm:p-3">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-1.5 text-[0.7rem] font-bold uppercase tracking-wider text-(--color-highlight)">
                    <LuFlame className="h-3.5 w-3.5" />
                    <span>{t("cart.total_nutrition", { defaultValue: "Total Nutrition" })}</span>
                  </div>
                  {nutritionSummary.totalGrams > 0 && (
                    <span className="text-[0.68rem] font-semibold text-(--color-text-main)/75">
                      ~{nutritionSummary.totalGrams}g
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-1 text-center">
                  <div className="rounded-lg bg-(--color-component-background)/60 p-1">
                    <span className="block text-[0.55rem] font-medium text-(--color-text-main)/60 uppercase">
                      Calories
                    </span>
                    <span className="block text-xs font-bold text-(--color-highlight)">
                      {nutritionSummary.calories}{" "}
                      <span className="text-[0.5rem] font-normal">kcal</span>
                    </span>
                  </div>
                  <div className="rounded-lg bg-(--color-component-background)/60 p-1">
                    <span className="block text-[0.55rem] font-medium text-(--color-text-main)/60 uppercase">
                      Protein
                    </span>
                    <span className="block text-xs font-bold text-(--color-text-main)">
                      {nutritionSummary.protein}g
                    </span>
                  </div>
                  <div className="rounded-lg bg-(--color-component-background)/60 p-1">
                    <span className="block text-[0.55rem] font-medium text-(--color-text-main)/60 uppercase">
                      Carbs
                    </span>
                    <span className="block text-xs font-bold text-(--color-text-main)">
                      {nutritionSummary.carbs}g
                    </span>
                  </div>
                  <div className="rounded-lg bg-(--color-component-background)/60 p-1">
                    <span className="block text-[0.55rem] font-medium text-(--color-text-main)/60 uppercase">
                      Fat
                    </span>
                    <span className="block text-xs font-bold text-(--color-text-main)">
                      {nutritionSummary.fat}g
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Subtotal + disclaimer */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-(--color-highlight)">
                  {t("cart.subtotal", { defaultValue: "Subtotal" })}
                </span>
                <span className="text-base font-bold text-(--color-highlight)">
                  {formatEUR(subtotal)}
                </span>
              </div>
              <p className="m-0 flex items-start gap-1.5 text-[0.72rem] italic text-(--color-text-main)/50">
                <LuInfo className="mt-px h-3 w-3 shrink-0" />
                {t("cart.price_disclaimer", {
                  defaultValue: "Final price may vary. Exact total confirmed at checkout.",
                })}
              </p>
            </div>

            {/* Unavailable warning message near CTA if items unavailable */}
            {hasUnavailableItems && (
              <p className="m-0 rounded-lg border border-amber-500/20 bg-amber-500/8 px-2.5 py-1.5 text-center text-xs font-semibold text-amber-700 dark:text-amber-400">
                {t("cart.itemUnavailable", {
                  defaultValue: "Some items in your cart are no longer available at this location",
                })}
              </p>
            )}

            {/* Checkout CTA */}
            <button
              id="cart-checkout-btn"
              type="button"
              disabled={hasUnavailableItems}
              onClick={() => {
                if (hasUnavailableItems) return;
                closeCart();
                navigate("/checkout");
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_22px_rgba(27,56,43,0.22)] transition duration-200 hover:-translate-y-px hover:shadow-[0_14px_28px_rgba(27,56,43,0.32)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
            >
              {t("cart.checkout", { defaultValue: "Proceed to Checkout" })}
              <LuArrowRight className="h-5 w-5 shrink-0" />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
