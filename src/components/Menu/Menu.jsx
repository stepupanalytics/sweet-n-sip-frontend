import { useTranslation } from "react-i18next";
import { Restaurant_Name } from "../../utils/constants";
import { useMenu } from "../../hooks/useMenu";
import MenuSkeleton from "./MenuSkeleton";

/*
// ============================================================================
// TODO: delete after successful development (Legacy Static Menu Implementation)
// ============================================================================
import { useState } from "react";
import enTranslations from "../../translations/en.json";
import MENU_TABS from "../../utils/menuData";

export function LegacyMenu() {
  const categories = MENU_TABS.map(tab => tab.id);
  const [activeCategory, setActiveCategory] = useState(
    MENU_TABS.find(tab => tab.id === "main_dishes")?.id ?? MENU_TABS[0]?.id ?? ""
  );
  const t = key => key.split(".").reduce((obj, k) => obj?.[k], enTranslations) ?? key;

  const selectedCategoryTab = MENU_TABS.find(item => item.id === activeCategory) ??
    MENU_TABS[0] ?? { items: [] };

  function openPdf() {
    window.open("./belqees-menu.pdf", "_blank");
  }

  return (
    <section
      className="relative min-h-screen overflow-hidden bg-(--color-component-background) px-4 py-10 sm:px-6 sm:py-12 md:px-8 lg:px-10 lg:py-16"
      id="menu"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-14 h-64 w-64 rounded-full bg-(--color-text-highlight)/22 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-11 lg:mb-12">
          <h1 className="text-sm font-semibold uppercase tracking-[0.24em] text-(--color-text-highlight) sm:text-base">
            {t("menu.eyebrow", { defaultValue: "Menu" })} {Restaurant_Name}
          </h1>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            {t("menu.title", { defaultValue: "Menu" })}
          </h2>
        </header>

        <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
          <aside className="order-1 min-w-0 max-w-full sm:overflow-hidden lg:w-fit lg:overflow-visible">
            <div className="flex flex-nowrap gap-2.5 overflow-x-auto sm:gap-3 lg:sticky lg:top-28 lg:flex-col lg:gap-2 lg:overflow-visible">
              <button
                type="button"
                onClick={openPdf}
                className={
                  "w-fit shrink-0 cursor-pointer rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition-all duration-200 sm:px-5 lg:w-full lg:shrink lg:rounded-2xl lg:px-4 lg:py-3 border-(--color-highlight)/14 bg-(--color-background)/55 text-(--color-text-main)/86 hover:border-(--color-highlight)/30 hover:bg-(--color-background) hover:text-(--color-highlight) "
                }
              >
                {t("menu.tabs.open_pdf")}
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`w-fit shrink-0 cursor-pointer rounded-xl border border-transparent px-4 py-2.5 text-left text-sm font-semibold transition-all duration-200 sm:px-5 lg:w-full lg:shrink lg:rounded-2xl lg:px-4 lg:py-3 ${
                    activeCategory === cat
                      ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) md:shadow-[0_12px_20px_rgba(87,16,32,0.2)]"
                      : "border-(--color-highlight)/14 bg-(--color-background)/55 text-(--color-text-main)/86 hover:border-(--color-highlight)/30 hover:bg-(--color-background) hover:text-(--color-highlight)"
                  }`}
                >
                  {t(`menu.tabs.${cat}`)}
                </button>
              ))}
            </div>
          </aside>

          <div className="order-2">
            <h3 className="mb-4 border-b border-(--color-highlight)/14 pb-2 text-2xl font-semibold text-(--color-text-main) lg:mb-6">
              {t(`menu.tabs.${activeCategory}`)}
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-2">
              {selectedCategoryTab.items.map(item => (
                <article
                  key={`${activeCategory}-${item.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-xl border border-(--color-highlight)/15 bg-linear-to-br from-(--color-background)/90 to-(--color-background)/70 shadow-[0_8px_24px_rgba(87,16,32,0.12)] backdrop-blur-sm transition-all duration-300 hover:shadow-[0_16px_36px_rgba(87,16,32,0.2)] hover:border-(--color-highlight)/30 hover:scale-105"
                >
                  <div className="flex items-center gap-2 justify-between border-b border-(--color-highlight)/10 px-3 py-2 sm:px-4 sm:py-2.5">
                    <h4 className="m-0 flex-1 text-sm font-bold tracking-tight text-(--color-text-main) sm:text-base">
                      {t(`menu.${activeCategory}.${item.name}`)}
                    </h4>
                    <div className="shrink-0 rounded-lg bg-(--color-highlight)/12 px-2.5 py-1 sm:px-3 sm:py-1.5">
                      <p className="m-0 whitespace-nowrap text-sm font-bold text-(--color-highlight) sm:text-base">
                        &euro; {item.price}
                      </p>
                    </div>
                  </div>

                  <div className="flex-1 px-3 py-2 sm:px-4 sm:py-2.5">
                    <p className="m-0 text-xs leading-relaxed text-(--color-text-main)/85 line-clamp-2 sm:text-[0.85rem]">
                      {t(`menu.${activeCategory}.${item.description}`)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
// ============================================================================
*/

function formatPrice(price) {
  if (price === undefined || price === null || price === "") return "";
  const num = Number(price);
  if (!isNaN(num) && typeof price !== "boolean") {
    return `€ ${num.toFixed(2)}`;
  }
  return String(price).startsWith("€") ? String(price) : `€ ${price}`;
}

export default function Menu() {
  const { t } = useTranslation();
  const {
    categories,
    activeCategoryId,
    setActiveCategoryId,
    selectedCategoryTab,
    loading,
    error,
    reload,
  } = useMenu();

  function openPdf() {
    window.open("./belqees-menu.pdf", "_blank");
  }

  return (
    <section
      className="relative min-h-screen overflow-hidden bg-(--color-component-background) px-4 py-10 sm:px-6 sm:py-12 md:px-8 lg:px-10 lg:py-16"
      id="menu"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-14 h-64 w-64 rounded-full bg-(--color-text-highlight)/22 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <header className="mx-auto mb-10 max-w-3xl text-center sm:mb-11 lg:mb-12">
          <h1 className="text-sm font-semibold uppercase tracking-[0.24em] text-(--color-text-highlight) sm:text-base">
            {t("menu.eyebrow", { defaultValue: "Menu" })} {Restaurant_Name}
          </h1>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            {t("menu.title", { defaultValue: "Menu" })}
          </h2>
        </header>

        {loading ? (
          <MenuSkeleton />
        ) : error ? (
          <div className="mx-auto max-w-md rounded-2xl border border-red-500/20 bg-red-500/10 p-6 text-center text-(--color-text-main)">
            <p className="font-semibold text-red-700 dark:text-red-400 mb-2">Failed to load menu</p>
            <p className="text-sm opacity-80 mb-4">
              {error.message || "Please check your network connection."}
            </p>
            <button
              type="button"
              onClick={reload}
              className="cursor-pointer rounded-xl bg-(--color-highlight) px-4 py-2 text-sm font-semibold text-(--color-background) transition hover:opacity-90"
            >
              Try Again
            </button>
          </div>
        ) : !categories.length ? (
          <div className="rounded-2xl border border-(--color-highlight)/15 bg-(--color-background)/55 p-12 text-center text-(--color-text-main)">
            <p className="text-lg font-medium">No menu items available at the moment.</p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
            <aside className="order-1 min-w-0 max-w-full sm:overflow-hidden lg:w-fit lg:overflow-visible">
              <div className="flex flex-nowrap gap-2.5 overflow-x-auto sm:gap-3 lg:sticky lg:top-28 lg:flex-col lg:gap-2 lg:overflow-visible">
                <button
                  type="button"
                  onClick={openPdf}
                  className={
                    "w-fit shrink-0 cursor-pointer rounded-xl border px-4 py-2.5 text-left text-sm font-semibold transition-all duration-200 sm:px-5 lg:w-full lg:shrink lg:rounded-2xl lg:px-4 lg:py-3 border-(--color-highlight)/14 bg-(--color-background)/55 text-(--color-text-main)/86 hover:border-(--color-highlight)/30 hover:bg-(--color-background) hover:text-(--color-highlight)"
                  }
                >
                  {t("menu.tabs.open_pdf", { defaultValue: "Open PDF" })}
                </button>
                {categories.map(cat => {
                  const isActive = activeCategoryId === cat.id || activeCategoryId === cat.handle;
                  return (
                    <button
                      key={cat.id || cat.handle}
                      type="button"
                      onClick={() => setActiveCategoryId(cat.id)}
                      className={`w-fit shrink-0 cursor-pointer rounded-xl border border-transparent px-4 py-2.5 text-left text-sm font-semibold transition-all duration-200 sm:px-5 lg:w-full lg:shrink lg:rounded-2xl lg:px-4 lg:py-3 ${
                        isActive
                          ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) md:shadow-[0_12px_20px_rgba(87,16,32,0.2)]"
                          : "border-(--color-highlight)/14 bg-(--color-background)/55 text-(--color-text-main)/86 hover:border-(--color-highlight)/30 hover:bg-(--color-background) hover:text-(--color-highlight)"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="order-2">
              <h3 className="mb-4 border-b border-(--color-highlight)/14 pb-2 text-2xl font-semibold text-(--color-text-main) lg:mb-6">
                {selectedCategoryTab?.name || ""}
              </h3>

              {!selectedCategoryTab?.items?.length ? (
                <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/40 p-8 text-center text-(--color-text-main)/80">
                  <p className="text-sm">No items found in this section.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-2">
                  {selectedCategoryTab.items.map(item => (
                    <article
                      key={item.id}
                      data-product-id={item.id}
                      data-variant-id={item.variant_id}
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
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
