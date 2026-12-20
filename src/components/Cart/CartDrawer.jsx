import { useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useTranslation } from "../../translations/en";
import {
  LuShoppingCart,
  LuX,
  LuTrash2,
  LuMinus,
  LuPlus,
  LuShoppingBag,
  LuArrowRight,
  LuInfo,
  LuCircleAlert,
} from "react-icons/lu";
import { formatMoney } from "../../utils/slotHelper";
import { sumNutrition } from "../../utils/nutrition";
import { getCartLineKey, hasBuildExtras } from "../../utils/cartLine";
import LineSelections from "./LineSelections";
import NutritionSummary from "../Nutrition/NutritionSummary";
import ClosedNotice from "../Notices/ClosedNotice";
import { useStoreStatus } from "../../hooks/useStoreStatus";

// â”€â”€ Quantity stepper â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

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
    <div className="flex items-center overflow-hidden rounded-lg border border-(--color-highlight)/20 bg-(--color-component-background)">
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
      <span className="min-w-7 border-x border-(--color-highlight)/15 text-center text-sm font-bold leading-8 text-(--color-text-main)">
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

// â”€â”€ Floating cart button â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function FloatingCartBtn() {
  const { itemCount, subtotal, openCart, isOpen } = useCart();
  const location = useLocation();
  const isCheckoutRoute = location.pathname.startsWith("/checkout");
  if (itemCount < 1 || isOpen || isCheckoutRoute) return null;

  return (
    <button
      id="floating-cart-btn"
      type="button"
      aria-label={`View bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}, ${formatMoney(subtotal)}`}
      onClick={openCart}
      className="group fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-70 mx-auto flex h-14 max-w-md cursor-pointer items-center gap-3 rounded-full border border-milk/15 bg-night/95 pl-2.5 pr-5 text-milk shadow-[0_14px_34px_-10px_rgba(13,17,48,0.65)] backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-night hover:shadow-[0_18px_38px_-10px_rgba(13,17,48,0.75)] active:scale-[0.98] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:mx-0 sm:h-13 sm:min-w-64 sm:max-w-none"
    >
      <span className="grid h-9 min-w-9 place-items-center rounded-full bg-yolk px-2 text-xs font-extrabold tabular-nums text-night shadow-xs">
        {itemCount > 99 ? "99+" : itemCount}
      </span>
      <span className="flex items-center gap-1.5 text-sm font-bold tracking-tight sm:text-[0.95rem]">
        <LuShoppingBag className="h-4 w-4 text-yolk/90 transition-transform duration-200 group-hover:scale-110" />
        <span>View bag</span>
      </span>
      <span className="ml-auto font-mono text-sm font-extrabold tabular-nums text-yolk sm:text-[0.95rem]">
        {formatMoney(subtotal)}
      </span>
    </button>
  );
}

// â”€â”€ Main Drawer â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export default function CartDrawer() {
  const {
    cart,
    subtotal,
    isOpen,
    closeCart,
    unavailableLineKeys = [],
    hasUnavailableItems = false,
    removeUnavailableItems,
  } = useCart();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isOpen: isStoreOpen, closedReason } = useStoreStatus();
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

  // Same rule the backend uses for the saved order: extras never added, null lines skipped
  const nutritionSummary = useMemo(() => sumNutrition(items), [items]);

  const handleOverlayClick = useCallback(
    e => {
      if (e.target === overlayRef.current) closeCart();
    },
    [closeCart]
  );

  return (
    <>
      {/* Floating cart button â€” fixed bottom-right */}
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
        className={`fixed bottom-0 right-0 top-0 z-90 flex w-full max-w-sm flex-col bg-(--color-background) shadow-[-8px_0_32px_rgba(20,26,68,0.15)] transition-transform duration-300 ease-in-out ${
          isOpen ? "visible translate-x-0" : "invisible translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-(--color-highlight)/12 bg-(--color-component-background)/90 px-5 py-4 backdrop-blur-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-(--color-highlight)/10 text-(--color-highlight)">
              <LuShoppingBag className="h-4 w-4" />
            </span>
            <h2 className="m-0 text-base font-bold tracking-tight text-(--color-text-main) sm:text-lg">
              {t("cart.title", { defaultValue: "Your bag" })}
            </h2>
            {items.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-(--color-highlight) px-1.5 text-[0.68rem] font-bold tabular-nums text-(--color-background)">
                {items.reduce((acc, it) => acc + (Number(it.quantity) || 1), 0)}
              </span>
            )}
          </div>
          <button
            id="cart-close-btn"
            type="button"
            aria-label="Close bag"
            onClick={closeCart}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-(--color-text-main)/75 transition hover:bg-(--color-highlight)/10 hover:text-(--color-highlight)"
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

        {/* Body â€” item list or empty state */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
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
                const isUnavailable = unavailableLineKeys.includes(getCartLineKey(item));
                return (
                  <li
                    key={getCartLineKey(item)}
                    data-variant-id={item.variant_id}
                    data-available={!isUnavailable}
                    className={`flex items-center gap-3 border-b border-(--color-highlight)/10 px-5 py-3 transition hover:bg-(--color-highlight)/5 ${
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
                            className="inline-flex shrink-0 items-center rounded border border-amber-500/30 bg-amber-500/15 px-1.5 py-0.5 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400"
                          >
                            {t("dish.unavailable", { defaultValue: "Unavailable" })}
                          </span>
                        )}
                      </div>
                      <LineSelections item={item} />
                      <p className="m-0 text-xs text-(--color-text-main)/60">
                        {formatMoney(item.unit_price)} {t("cart.per_unit", { defaultValue: "each" })}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <QuantityStepper item={item} isUnavailable={isUnavailable} />
                      {/* Line subtotal */}
                      <p className="m-0 text-sm font-bold text-(--color-highlight)">
                        {formatMoney(item.unit_price * item.quantity)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer â€” only shown when there are items */}
        {items.length > 0 && (
          <div className="flex shrink-0 flex-col gap-3 border-t border-(--color-highlight)/10 bg-(--color-component-background) px-5 py-4">
            {/* Total Nutrition Summary in Cart Drawer */}
            <NutritionSummary
              nutrition={nutritionSummary.nutrition}
              totalGrams={nutritionSummary.total_grams}
              skippedCount={nutritionSummary.nutrition_lines_skipped}
              showExtrasNote={items.some(hasBuildExtras)}
              compact
              className="rounded-xl border border-(--color-highlight)/15 bg-(--color-background)/70 p-2.5 sm:p-3"
            />

            {/* Subtotal + disclaimer */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-base font-bold text-(--color-highlight)">
                  {t("cart.subtotal", { defaultValue: "Subtotal" })}
                </span>
                <span className="text-base font-bold text-(--color-highlight)">
                  {formatMoney(subtotal)}
                </span>
              </div>
              <p className="m-0 flex items-start gap-1.5 text-xs italic text-(--color-text-main)/50">
                <LuInfo className="mt-px h-3 w-3 shrink-0" />
                {t("cart.price_disclaimer", {
                  defaultValue: "Final price may vary. Exact total confirmed at checkout.",
                })}
              </p>
            </div>

            {/* Unavailable warning message near CTA if items unavailable */}
            {hasUnavailableItems && (
              <p className="m-0 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2.5 py-1.5 text-center text-xs font-semibold text-amber-700 dark:text-amber-400">
                {t("cart.itemUnavailable", {
                  defaultValue: "Some items in your cart are no longer available at this location",
                })}
              </p>
            )}

            {!isStoreOpen && <ClosedNotice reason={closedReason ?? "closed"} />}

            {/* Checkout CTA */}
            <button
              id="cart-checkout-btn"
              type="button"
              disabled={hasUnavailableItems || !isStoreOpen}
              onClick={() => {
                if (hasUnavailableItems || !isStoreOpen) return;
                closeCart();
                navigate("/checkout");
              }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-5 py-3.5 text-base font-bold text-(--color-background) shadow-[0_10px_22px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-px hover:shadow-[0_14px_28px_rgba(20,26,68,0.32)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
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
