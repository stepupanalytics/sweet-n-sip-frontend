import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../../translations/en";
import { LuCheck, LuCircleAlert, LuPlus } from "react-icons/lu";
import { formatExtraConflict } from "../../utils/mealBuilder";
import { formatPrice } from "../../utils/currency";
import MenuItemImage from "./MenuItemImage";

/**
 * One menu item as a row: photo, name, short label, description, price and an add button.
 * An item with several SKUs (a milkshake's flavours) shows a picker: the description follows the
 * chosen SKU, and the add button adds it. Stock labels come from the API ready to show.
 *
 * An item that can have extras (`hasExtras`) doesn't add straight away: the add button opens the
 * item sheet, where the guest picks the flavour and extras. Its card shows no flavour picker.
 * @param {{
 *   item: import("../../services/menuService").MenuItem,
 *   hasExtras?: boolean,
 *   onAddToCart?: (item: object, sku: object) => { ok: boolean, conflict?: object },
 *   onOpenOptions?: (item: object, trigger: HTMLElement, onAdded: () => void) => void,
 * }} props
 */
export default function MenuItemCard({ item, hasExtras = false, onAddToCart, onOpenOptions }) {
  const { t } = useTranslation();
  const skus = item.skus || [];
  const hasChoices = skus.length > 1;
  const [chosenId, setChosenId] = useState(null);
  // The guest's choice while it can still be ordered, else the first SKU that can
  const chosen =
    skus.find(sku => sku.variant_id === chosenId && sku.available) ||
    skus.find(sku => sku.available) ||
    skus[0];
  const isAvailable = item.available !== false && chosen?.available !== false;

  const [added, setAdded] = useState(false);
  const [addMessage, setAddMessage] = useState("");
  const timers = useRef([]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  function showAdded() {
    setAddMessage("");
    setAdded(true);
    timers.current.push(setTimeout(() => setAdded(false), 1200));
  }

  function handleAdd(event) {
    if (!onAddToCart || added || !isAvailable) return;
    if (hasExtras && onOpenOptions) {
      onOpenOptions(item, event.currentTarget, showAdded);
      return;
    }
    const result = onAddToCart(item, chosen);
    if (result?.ok === false) {
      setAddMessage(formatExtraConflict(t, result.conflict));
      timers.current.push(setTimeout(() => setAddMessage(""), 5000));
      return;
    }
    showAdded();
  }

  const displayName = hasChoices && chosen ? `${item.name} (${chosen.title})` : item.name;
  const price = chosen?.price ?? item.price;
  // On a sheet item the flavour is picked in the sheet, so the card prices from the cheapest
  const sheetPrices = skus.filter(sku => sku.available).map(sku => Number(sku.price));
  const fromPrice = sheetPrices.length ? Math.min(...sheetPrices) : price;
  const showFrom = hasExtras && hasChoices && new Set(sheetPrices).size > 1;
  const description =
    hasExtras && hasChoices ? item.description : (chosen?.description ?? item.description);

  return (
    <article
      data-product-id={item.id}
      data-variant-id={chosen?.variant_id}
      data-available={isAvailable ? "true" : "false"}
      aria-disabled={!isAvailable || undefined}
      className={`flex items-start gap-3 border-t border-dashed border-cabin/20 py-3 first:border-t-0 ${
        item.available !== false ? "" : "opacity-55"
      }`}
    >
      <div className="relative shrink-0">
        <MenuItemImage item={item} className="h-16 w-16" />
        {item.available === false && (
          <span className="absolute inset-x-0 bottom-0 rounded-b-xl bg-night/85 py-0.5 text-center text-[10px] font-bold text-white">
            {t("dish.sold_out", { defaultValue: "Sold out" })}
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="text-base font-extrabold leading-snug text-night">{item.name}</span>
          <span aria-hidden="true" className="leader" />
          <span className="shrink-0 text-base font-black tabular-nums text-cabin">
            {showFrom
              ? t("menu.from_price", { price: formatPrice(fromPrice), defaultValue: "from {{price}}" })
              : formatPrice(hasExtras && hasChoices ? fromPrice : price)}
          </span>
        </span>
        {item.subtitle && (
          <span className="mt-0.5 block text-sm font-bold leading-snug text-cabin-dark">{item.subtitle}</span>
        )}
        {item.portion && (
          <span className="mt-0.5 block text-xs font-bold uppercase tracking-wide text-cabin-dark">
            {item.portion}
          </span>
        )}
        {description && (
          <span className="mt-0.5 block text-sm leading-snug text-muted">{description}</span>
        )}

        {item.stock_label && (
          <p
            className={`m-0 mt-1 text-xs font-bold ${
              item.stock_status === "out_of_stock" ? "text-muted" : "text-cabin"
            }`}
          >
            {item.stock_label}
          </p>
        )}

        {hasExtras && isAvailable && (
          <p className="m-0 mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-bold">
            {hasChoices && (
              <span className="rounded-full bg-cabin/8 px-2 py-0.5 text-cabin">
                {t("menu.choices_count", {
                  count: skus.filter(sku => sku.available).length,
                  defaultValue: "{{count}} flavours",
                })}
              </span>
            )}
            <span className="rounded-full bg-yolk/35 px-2 py-0.5 text-night">
              {t("menu.extras_available", { defaultValue: "+ Extras available" })}
            </span>
          </p>
        )}

        {hasChoices && !hasExtras && (
          <div
            role="radiogroup"
            aria-label={t("menu.choose_option", { defaultValue: "Choose one for {{name}}", name: item.name })}
            className="mt-2 flex flex-wrap gap-1.5"
          >
            {skus.map(sku => {
              const selected = sku.variant_id === chosen?.variant_id;
              return (
                <button
                  key={sku.variant_id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!sku.available}
                  title={sku.stock_label || undefined}
                  onClick={() => setChosenId(sku.variant_id)}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-bold transition-colors disabled:cursor-not-allowed ${
                    selected
                      ? "border-cabin bg-cabin text-white"
                      : "border-cabin/20 bg-card text-cabin hover:border-cabin/50 disabled:border-muted/25 disabled:text-muted/70 disabled:line-through disabled:hover:border-muted/25"
                  }`}
                >
                  <span>{sku.title}</span>
                  {sku.stock_label && (
                    <span className={`font-semibold no-underline ${selected ? "text-white/85" : "text-muted"}`}>
                      · {sku.stock_label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {addMessage && (
          <p role="alert" className="m-0 mt-2 flex items-start gap-1.5 text-xs font-medium text-cabin-dark">
            <LuCircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{addMessage}</span>
          </p>
        )}
      </div>

      {isAvailable && onAddToCart && (
        <button
          id={`add-to-cart-${item.id}`}
          type="button"
          disabled={added}
          onClick={handleAdd}
          aria-haspopup={hasExtras ? "dialog" : undefined}
          aria-label={
            hasExtras
              ? t("menu.choose_named", { defaultValue: "Choose options for {{name}}", name: item.name })
              : t("cart.add_named", { defaultValue: "Add {{name}} to bag", name: displayName })
          }
          className={`mt-0.5 grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-night shadow-[0_2px_0_var(--color-sns-pill-dark)] transition-colors disabled:cursor-default ${
            added ? "bg-yolk" : "bg-pill"
          }`}
        >
          {added ? <LuCheck className="h-5 w-5" aria-hidden="true" /> : <LuPlus className="h-5 w-5" aria-hidden="true" />}
        </button>
      )}
    </article>
  );
}
