import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuShoppingCart, LuCheck, LuCircleAlert } from "react-icons/lu";

function formatPrice(price) {
  if (price === undefined || price === null || price === "") return "";
  const num = Number(price);
  if (!isNaN(num) && typeof price !== "boolean") {
    return `€ ${num.toFixed(2)}`;
  }
  return String(price).startsWith("€") ? String(price) : `€ ${price}`;
}

/**
 * @param {{ item: object, onAddToCart?: (item: object) => void }} props
 */
export default function MenuItemCard({ item, onAddToCart }) {
  const { t } = useTranslation();
  const isAvailable = item.available !== false;
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (!onAddToCart || added) return;
    onAddToCart(item);
    // Brief "Added ✓" flash feedback
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  if (!isAvailable) {
    return (
      <article
        data-product-id={item.id}
        data-variant-id={item.variant_id}
        data-available="false"
        aria-disabled="true"
        className="group relative flex flex-col overflow-hidden rounded-xl border border-(--color-highlight)/15 bg-(--color-background)/75 shadow-[0_4px_16px_rgba(87,16,32,0.06)] backdrop-blur-xs opacity-90 transition-all duration-300 select-none"
      >
        {/* Header Section */}
        <div className="flex items-center gap-2 justify-between border-b border-(--color-highlight)/10 px-3 py-2 sm:px-4 sm:py-2.5">
          <h4 className="m-0 flex-1 text-sm font-bold tracking-tight text-(--color-text-main)/80 sm:text-base">
            {item.name}
          </h4>

          <div className="shrink-0 rounded-lg border border-(--color-highlight)/10 bg-(--color-highlight)/5 px-2.5 py-1 sm:px-3 sm:py-1.5">
            <p className="m-0 whitespace-nowrap text-sm font-semibold text-(--color-text-main)/60 sm:text-base">
              {formatPrice(item.price)}
            </p>
          </div>
        </div>

        {/* Description Section */}
        {item.description ? (
          <div className="flex-1 px-3 py-2 sm:px-4 sm:py-2.5">
            <p className="m-0 text-xs leading-relaxed text-(--color-text-main)/75 line-clamp-2 sm:text-[0.85rem]">
              {item.description}
            </p>
          </div>
        ) : (
          <div className="flex-1 min-h-[1.5rem]" />
        )}

        {/* Bottom Unavailable Notice Banner */}
        <div className="mt-auto px-3 pb-2.5 pt-1 sm:px-4 sm:pb-3">
          <div className="flex items-center gap-1.5 rounded-lg border border-(--color-highlight)/15 bg-(--color-highlight)/6 px-2.5 py-1.5 text-xs font-medium text-(--color-highlight)">
            <LuCircleAlert className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t("dish.currentlyUnavailable", {
                defaultValue: "Currently unavailable at this location",
              })}
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      data-product-id={item.id}
      data-variant-id={item.variant_id}
      data-available="true"
      className="group relative flex flex-col overflow-hidden rounded-xl border border-(--color-highlight)/15 bg-linear-to-br from-(--color-background)/90 to-(--color-background)/70 shadow-[0_8px_24px_rgba(87,16,32,0.12)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_16px_36px_rgba(87,16,32,0.2)] hover:border-(--color-highlight)/30 hover:scale-105"
    >
      {/* Header Section */}
      <div className="flex items-center gap-2 justify-between border-b border-(--color-highlight)/10 px-3 py-2 sm:px-4 sm:py-2.5">
        <h4 className="m-0 flex-1 text-sm font-bold tracking-tight text-(--color-text-main) sm:text-base">
          {item.name}
        </h4>
        <div className="shrink-0 rounded-lg bg-(--color-highlight)/12 px-2.5 py-1 sm:px-3 sm:py-1.5">
          <p className="m-0 whitespace-nowrap text-sm font-bold text-(--color-highlight) sm:text-base">
            {formatPrice(item.price)}
          </p>
        </div>
      </div>

      {/* Description Section */}
      {item.description ? (
        <div className="flex-1 px-3 py-2 sm:px-4 sm:py-2.5">
          <p className="m-0 text-xs leading-relaxed text-(--color-text-main)/85 line-clamp-2 sm:text-[0.85rem]">
            {item.description}
          </p>
        </div>
      ) : (
        <div className="flex-1 min-h-[1.5rem]" />
      )}

      {/* Add to Cart + flash feedback */}
      {onAddToCart && (
        <div className="mt-auto px-3 pb-2.5 pt-1 sm:px-4 sm:pb-3">
          <button
            id={`add-to-cart-${item.id}`}
            type="button"
            disabled={added}
            onClick={handleAdd}
            className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-semibold shadow-[0_4px_12px_rgba(87,16,32,0.22)] transition-all duration-200 disabled:cursor-default ${
              added
                ? "bg-green-600 text-white shadow-[0_4px_12px_rgba(22,163,74,0.25)]"
                : "bg-(--color-highlight) text-(--color-background) hover:opacity-90 hover:shadow-[0_6px_16px_rgba(87,16,32,0.32)]"
            }`}
          >
            {added ? (
              <>
                <LuCheck className="h-3.5 w-3.5 shrink-0" />
                {t("cart.added", { defaultValue: "Added!" })}
              </>
            ) : (
              <>
                <LuShoppingCart className="h-3.5 w-3.5 shrink-0" />
                {t("cart.add_to_cart", { defaultValue: "Add to cart" })}
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}
