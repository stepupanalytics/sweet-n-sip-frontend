import { useCallback, useEffect, useRef, useState } from "react";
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
  LuCheck,
  LuCalendarDays,
  LuClock3,
  LuCircleAlert,
} from "react-icons/lu";

// ── Helpers ────────────────────────────────────────────────────────────────

/**
 * Format a number as a Dutch-locale Euro string (e.g. € 9,95).
 * Prices from the menu API are already decimal euros — do NOT divide by 100.
 */
function formatEur(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return "—";
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
  }).format(Number(amount));
}

/** Get today's date in Amsterdam timezone as YYYY-MM-DD */
function todayAmsterdam() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Returns true if the given YYYY-MM-DD + HH:MM slot is at least 30 min from now
 * in Europe/Amsterdam timezone.
 */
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

// ── Quantity stepper ───────────────────────────────────────────────────────

function QuantityStepper({ item, isUnavailable = false }) {
  const { updateQuantity, removeFromCart } = useCart();

  function change(delta) {
    if (delta > 0 && isUnavailable) return;
    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(item.variant_id);
    } else {
      updateQuantity(item.variant_id, newQty);
    }
  }

  return (
    <div className="flex items-center overflow-hidden rounded-lg border-[1.5px] border-(--color-highlight)/20 bg-(--color-component-background)">
      <button
        id={`cart-decrease-${item.variant_id}`}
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
        id={`cart-increase-${item.variant_id}`}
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

// ── Schedule Panel ─────────────────────────────────────────────────────────

function SchedulePanel({ cart }) {
  const { setOrderKind, setScheduleSlot } = useCart();
  const { t } = useTranslation();

  const isScheduled = cart.order_kind === "scheduled";

  // Initialise from cart (covers page-refresh restore from localStorage).
  // We use cart values as the source of truth; local state only buffers
  // in-progress edits before validation passes.
  const [date, setDate] = useState(() => cart.requested_date || todayAmsterdam());
  const [time, setTime] = useState(() => cart.requested_time || "12:00");
  const [slotError, setSlotError] = useState("");

  function handleToggle() {
    const newKind = isScheduled ? "immediate" : "scheduled";
    setOrderKind(newKind);
    setSlotError("");
    if (newKind === "scheduled") validateAndSave(date, time);
  }

  function validateAndSave(d, tm) {
    if (!isSlotValid(d, tm)) {
      setSlotError(
        t("cart.slot_in_past", {
          defaultValue: "Please choose a time at least 30 minutes from now (Netherlands time).",
        })
      );
    } else {
      setSlotError("");
      setScheduleSlot(d, tm);
    }
  }

  return (
    <div className="rounded-xl border-[1.5px] border-(--color-highlight)/12 bg-(--color-background)/70 p-3">
      {/* Toggle row */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-(--color-text-main)">
          {t("cart.scheduled", { defaultValue: "Schedule for later" })}
        </span>
        {/* Toggle switch — px units for cross-device alignment */}
        <button
          id="cart-schedule-toggle"
          role="switch"
          aria-checked={isScheduled}
          aria-label="Toggle scheduled order"
          onClick={handleToggle}
          style={{ width: 44, height: 24, padding: 0, fontSize: 0, lineHeight: 0 }}
          className={`relative shrink-0 cursor-pointer rounded-full border-none transition-colors duration-200 ${
            isScheduled ? "bg-(--color-highlight)" : "bg-(--color-highlight)/20"
          }`}
        >
          <span
            style={{
              position: "absolute",
              top: 3,
              left: isScheduled ? 23 : 3,
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: "0 1px 4px rgba(0,0,0,0.22)",
              transition: "left 0.22s cubic-bezier(0.4,0,0.2,1)",
              display: "block",
              flexShrink: 0,
            }}
          />
        </button>
      </div>

      {/* Date + time pickers — only when scheduled */}
      {isScheduled && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="cart-date-input"
              className="flex items-center gap-1 text-[0.7rem] font-semibold uppercase tracking-wide text-(--color-text-main)/60"
            >
              <LuCalendarDays className="h-3 w-3" />
              {t("cart.date", { defaultValue: "Date" })}
            </label>
            <input
              id="cart-date-input"
              type="date"
              value={date}
              min={todayAmsterdam()}
              onChange={e => {
                setDate(e.target.value);
                validateAndSave(e.target.value, time);
              }}
              className="w-full rounded-lg border-[1.5px] border-(--color-highlight)/20 bg-(--color-background) px-2 py-1.5 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight)"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="cart-time-input"
              className="flex items-center gap-1 text-[0.7rem] font-semibold uppercase tracking-wide text-(--color-text-main)/60"
            >
              <LuClock3 className="h-3 w-3" />
              {t("cart.time", { defaultValue: "Time" })}
            </label>
            <input
              id="cart-time-input"
              type="time"
              value={time}
              step="1800"
              onChange={e => {
                setTime(e.target.value);
                validateAndSave(date, e.target.value);
              }}
              className="w-full rounded-lg border-[1.5px] border-(--color-highlight)/20 bg-(--color-background) px-2 py-1.5 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight)"
            />
          </div>

          {slotError && (
            <p
              role="alert"
              className="col-span-2 rounded-lg border border-red-500/20 bg-red-500/8 px-2.5 py-1.5 text-xs text-red-700"
            >
              {slotError}
            </p>
          )}

          {!slotError && cart.requested_date && cart.requested_time && (
            <p className="col-span-2 flex items-center gap-1 text-xs font-semibold text-green-600">
              <LuCheck className="h-3.5 w-3.5" />
              {cart.requested_date} at {cart.requested_time}
            </p>
          )}
        </div>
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
      className="fixed bottom-6 right-6 z-70 flex cursor-pointer items-center gap-2 rounded-full border-none bg-(--color-highlight) px-5 py-4 text-(--color-background) shadow-[0_8px_28px_rgba(87,16,32,0.38),0_2px_8px_rgba(87,16,32,0.2)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(87,16,32,0.45)]"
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
        className={`fixed bottom-0 right-0 top-0 z-90 flex w-full max-w-[420px] flex-col bg-(--color-background) shadow-[-8px_0_32px_rgba(87,16,32,0.18)] transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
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
        <div className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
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
                    key={item.variant_id}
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
                      <p className="m-0 text-xs text-(--color-text-main)/60">
                        {formatEur(item.unit_price)} {t("cart.per_unit", { defaultValue: "each" })}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <QuantityStepper item={item} isUnavailable={isUnavailable} />
                      {/* Line subtotal — calculated locally */}
                      <p className="m-0 text-sm font-bold text-(--color-highlight)">
                        {formatEur(item.unit_price * item.quantity)}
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
            {/* Schedule toggle */}
            <SchedulePanel cart={cart} />

            {/* Subtotal + disclaimer */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-(--color-highlight)">
                  {t("cart.subtotal", { defaultValue: "Subtotal" })}
                </span>
                <span className="text-base font-bold text-(--color-highlight)">
                  {formatEur(subtotal)}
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
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_22px_rgba(87,16,32,0.28)] transition duration-200 hover:-translate-y-px hover:shadow-[0_14px_28px_rgba(87,16,32,0.35)] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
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
