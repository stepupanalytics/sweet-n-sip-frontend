import { useEffect, useRef, useState } from "react";
import { LuCheck, LuCircleAlert, LuMinus, LuPlus, LuX } from "react-icons/lu";
import { useTranslation } from "../../translations/en";
import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../utils/currency";
import { MAX_PER_SKU, getLineUnitPrice, getVariantQuantity } from "../../utils/cartLine";
import { formatExtraConflict } from "../../utils/mealBuilder";
import MenuItemImage from "./MenuItemImage";

const CLOSE_MS = 220;
const DRAG_CLOSE_PX = 90;
const FOCUSABLE =
  'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

/**
 * The item sheet: opens from a menu item that can have extras. The guest picks a flavour (when
 * the item has several), ticks any extras and sets how many, then adds it to the bag and is back
 * on the menu. A bottom sheet on phones, a centred dialog from the `sm` breakpoint.
 *
 * Extras are offered only on a flavour whose `addons_available` is true, and every add-on in the
 * menu's `addons` is offered there. Each goes on an item once at most, so they are checkboxes.
 * @param {{
 *   item: import("../../services/menuService").MenuItem,
 *   addons: import("../../services/menuService").MenuAddon[],
 *   onAdd: (sku: object, addons: object[], quantity: number) => { ok: boolean, conflict?: object },
 *   onClose: (added: boolean) => void,
 * }} props
 */
export default function ItemOptionsSheet({ item, addons, onAdd, onClose }) {
  const { t } = useTranslation();
  const { cart } = useCart();
  const panelRef = useRef(null);
  const drag = useRef(null);

  const skus = item.skus || [];
  const hasChoices = skus.length > 1;
  const firstAvailable = skus.find(sku => sku.available) || skus[0];
  const [chosenId, setChosenId] = useState(firstAvailable?.variant_id);
  const chosen = skus.find(sku => sku.variant_id === chosenId) || firstAvailable;

  const offersExtras = Boolean(chosen?.addons_available) && addons.length > 0;
  const [pickedIds, setPickedIds] = useState([]);
  // Picks stay ticked across flavours, but only count on a flavour that can have extras
  const pickedAddons = offersExtras ? addons.filter(a => pickedIds.includes(a.variant_id)) : [];

  const inBag = getVariantQuantity(cart.items, chosen?.variant_id);
  const maxQuantity = Math.max(0, MAX_PER_SKU - inBag);
  const [quantityWanted, setQuantity] = useState(1);
  const quantity = Math.min(quantityWanted, Math.max(1, maxQuantity));

  const unitPrice = getLineUnitPrice(chosen?.price, pickedAddons);
  const [message, setMessage] = useState("");
  const [closing, setClosing] = useState(false);

  function requestClose(added = false) {
    if (closing) return;
    setClosing(true);
    setTimeout(() => onClose(added), CLOSE_MS);
  }

  // Lock the page behind, and move focus into the sheet
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      event.stopPropagation();
      requestClose();
      return;
    }
    if (event.key !== "Tab") return;
    // Keep keyboard focus inside the sheet
    const focusable = [...panelRef.current.querySelectorAll(FOCUSABLE)];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  // Drag the handle down to close, on touch screens
  function handlePointerDown(event) {
    if (event.pointerType === "mouse") return;
    drag.current = { startY: event.clientY, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function handlePointerMove(event) {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, event.clientY - drag.current.startY);
    panelRef.current.style.transition = "none";
    panelRef.current.style.transform = `translateY(${drag.current.dy}px)`;
  }
  function handlePointerUp() {
    if (!drag.current) return;
    const { dy } = drag.current;
    drag.current = null;
    panelRef.current.style.transition = "";
    panelRef.current.style.transform = "";
    if (dy > DRAG_CLOSE_PX) requestClose();
  }

  function toggleExtra(id) {
    setMessage("");
    setPickedIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]));
  }

  function handleAdd() {
    if (!chosen?.available || maxQuantity < 1) return;
    const result = onAdd(chosen, pickedAddons, quantity);
    if (result?.ok === false) {
      setMessage(formatExtraConflict(t, result.conflict));
      return;
    }
    requestClose(true);
  }

  const description = chosen?.description ?? item.description;
  const titleId = `sheet-title-${item.id}`;
  const canAdd = Boolean(chosen?.available) && maxQuantity >= 1;

  return (
    <div className="fixed inset-0 z-90" onKeyDown={handleKeyDown}>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={() => requestClose()}
        className={`absolute inset-0 bg-night/55 backdrop-blur-xs transition-opacity duration-200 starting:opacity-0 ${
          closing ? "opacity-0" : "opacity-100"
        }`}
      />

      <div className="pointer-events-none absolute inset-0 flex items-end justify-center sm:items-center sm:p-6">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className={`pointer-events-auto relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-card text-night shadow-[0_-12px_40px_rgba(38,16,27,0.25)] outline-none transition duration-300 ease-out starting:translate-y-full sm:max-h-[85vh] sm:max-w-lg sm:rounded-[28px] sm:shadow-[0_24px_60px_rgba(38,16,27,0.35)] sm:starting:translate-y-6 sm:starting:opacity-0 ${
            closing ? "translate-y-full sm:translate-y-6 sm:opacity-0" : "translate-y-0"
          }`}
        >
          {/* Header: drag handle, photo, name, close */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="shrink-0 touch-none border-b border-dashed border-cabin/20 px-5 pb-4 pt-2.5 sm:touch-auto sm:pt-5"
          >
            <div aria-hidden="true" className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-night/15 sm:hidden" />
            <div className="flex items-start gap-3.5">
              <MenuItemImage item={item} className="h-16 w-16 shrink-0" />
              <div className="min-w-0 flex-1 pt-0.5">
                <h2 id={titleId} className="m-0 text-lg font-extrabold leading-snug text-night">
                  {item.name}
                </h2>
                {item.subtitle && (
                  <p className="m-0 mt-0.5 text-sm font-bold leading-snug text-cabin-dark">{item.subtitle}</p>
                )}
                <p className="m-0 mt-1 text-base font-black tabular-nums text-cabin">
                  {formatPrice(chosen?.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => requestClose()}
                aria-label={t("menu.sheet_close", { defaultValue: "Close" })}
                className="-mr-1.5 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full bg-night/5 text-night/70 transition hover:bg-night/10 hover:text-night focus-visible:outline-2 focus-visible:outline-cabin"
              >
                <LuX className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {description && (
              <p className="m-0 mt-3 text-sm leading-snug text-muted">{description}</p>
            )}
          </div>

          {/* Choices */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
            {hasChoices && (
              <fieldset className="m-0 mb-5 border-0 p-0">
                <SectionTitle
                  title={t("menu.choose_flavour", { defaultValue: "Choose a flavour" })}
                  badge={t("menu.required", { defaultValue: "Required" })}
                  badgeTone="required"
                />
                <div className="flex flex-wrap gap-2">
                  {skus.map(sku => {
                    const selected = sku.variant_id === chosen?.variant_id;
                    return (
                      <label
                        key={sku.variant_id}
                        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-cabin ${
                          !sku.available
                            ? "cursor-not-allowed border-muted/20 text-muted/60 line-through"
                            : selected
                              ? "cursor-pointer border-cabin bg-cabin text-white"
                              : "cursor-pointer border-cabin/20 bg-card text-cabin hover:border-cabin/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`flavour-${item.id}`}
                          className="sr-only"
                          checked={selected}
                          disabled={!sku.available}
                          onChange={() => {
                            setMessage("");
                            setChosenId(sku.variant_id);
                          }}
                        />
                        {selected && <LuCheck className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
                        <span>{sku.title}</span>
                        {sku.stock_label && (
                          <span className={`text-xs font-semibold no-underline ${selected ? "text-white/85" : "text-muted"}`}>
                            · {sku.stock_label}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {offersExtras ? (
              <fieldset className="m-0 border-0 p-0">
                <SectionTitle
                  title={t("menu.addons_title", { defaultValue: "Add extras" })}
                  badge={t("menu.optional", { defaultValue: "Optional" })}
                />
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {addons.map(addon => {
                    const checked = pickedIds.includes(addon.variant_id);
                    return (
                      <label
                        key={addon.variant_id}
                        className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border-2 px-3 py-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-cabin ${
                          checked ? "border-cabin bg-blush" : "border-cabin/12 bg-card hover:border-cabin/35"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={checked}
                          onChange={() => toggleExtra(addon.variant_id)}
                        />
                        <span
                          aria-hidden="true"
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 transition-colors ${
                            checked ? "border-cabin bg-cabin text-white" : "border-cabin/35 bg-card"
                          }`}
                        >
                          {checked && <LuCheck className="h-3.5 w-3.5" strokeWidth={3} />}
                        </span>
                        <span className={`min-w-0 flex-1 text-sm ${checked ? "font-bold" : "font-semibold"} text-night`}>
                          {addon.title}
                        </span>
                        <span className={`shrink-0 text-sm font-bold tabular-nums ${checked ? "text-cabin" : "text-muted"}`}>
                          +{formatPrice(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ) : (
              hasChoices && (
                <p className="m-0 rounded-2xl bg-milk px-4 py-3 text-sm font-semibold text-muted">
                  {t("menu.no_extras_on", {
                    flavour: chosen?.title,
                    defaultValue: "Extras aren't available on {{flavour}}.",
                  })}
                </p>
              )
            )}
          </div>

          {/* Footer: how many, and add */}
          <div className="shrink-0 border-t border-cabin/10 bg-card px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3.5">
            {(message || maxQuantity < 1) && (
              <p role="alert" className="m-0 mb-3 flex items-start gap-1.5 text-xs font-semibold text-cabin-dark">
                <LuCircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {message ||
                    t("menu.max_in_bag", {
                      max: MAX_PER_SKU,
                      defaultValue: "You already have {{max}} of this in your bag, the most per order.",
                    })}
                </span>
              </p>
            )}
            <div className="flex items-center gap-3">
              <div
                role="group"
                aria-label={t("menu.quantity", { defaultValue: "Quantity" })}
                className="flex h-13 shrink-0 items-center rounded-full border-2 border-cabin/15 bg-milk"
              >
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                  aria-label={t("menu.decrease", { defaultValue: "One fewer" })}
                  className="grid h-full w-11 cursor-pointer place-items-center rounded-l-full text-cabin transition hover:bg-cabin/8 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <LuMinus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span aria-live="polite" className="min-w-6 text-center text-base font-black tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                  disabled={quantity >= maxQuantity}
                  aria-label={t("menu.increase", { defaultValue: "One more" })}
                  className="grid h-full w-11 cursor-pointer place-items-center rounded-r-full text-cabin transition hover:bg-cabin/8 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <LuPlus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!canAdd || closing}
                className="flex h-13 min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 rounded-full bg-pill px-5 text-base font-extrabold text-night shadow-[0_3px_0_var(--color-sns-pill-dark)] transition active:translate-y-0.5 active:shadow-[0_1px_0_var(--color-sns-pill-dark)] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
              >
                <span className="truncate">
                  {quantity > 1
                    ? t("menu.add_n_to_bag", { count: quantity, defaultValue: "Add {{count}} to bag" })
                    : t("menu.add_to_bag", { defaultValue: "Add to bag" })}
                </span>
                <span className="shrink-0 tabular-nums">{formatPrice(unitPrice * quantity)}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionTitle({ title, badge, badgeTone = "optional" }) {
  return (
    <legend className="mb-2.5 flex w-full items-center justify-between gap-2 p-0">
      <span className="text-sm font-extrabold uppercase tracking-wide text-night">{title}</span>
      <span
        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
          badgeTone === "required" ? "bg-cabin text-white" : "bg-night/6 text-muted"
        }`}
      >
        {badge}
      </span>
    </legend>
  );
}
