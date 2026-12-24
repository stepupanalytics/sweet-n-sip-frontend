import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "../../translations/en";
import { useMenu } from "../../hooks/useMenu";
import { useCart } from "../../context/CartContext";
import { formatCategoryName, isBuildCategory } from "../../utils/mealBuilder";
import MenuItemCard from "./MenuItemCard";
import MealBuilder from "./MealBuilder";
import ItemOptionsSheet from "./ItemOptionsSheet";
import MenuSkeleton, { MenuChipsSkeleton } from "./MenuSkeleton";

export default function Menu() {
  const { t } = useTranslation();
  const {
    menu,
    categories,
    addons,
    mealBuilder,
    dietTagLegend,
    menuInfo,
    loading,
    error,
    reload,
  } = useMenu();
  const { hash } = useLocation();
  const { addToCart, cart } = useCart();

  function addLine(line) {
    return addToCart(line);
  }

  // Single items: never carry a build. `sku` is the chosen SKU (the item's only one, or a flavour),
  // `pickedAddons` the add-ons ticked for it. The cart adds their prices to the SKU's.
  function handleAddToCart(item, sku, pickedAddons = [], quantity = 1) {
    const chosen = sku || item.skus?.[0];
    const hasChoices = (item.skus?.length || 0) > 1;
    return addLine({
      product_id: item.product_id || item.id,
      variant_id: chosen?.variant_id || item.variant_id,
      handle: chosen?.sku || item.handle,
      title: hasChoices && chosen ? `${item.name} (${chosen.title})` : item.name,
      unit_price: Number(chosen?.price ?? item.price),
      addons: chosen?.addons_available ? pickedAddons : [],
      quantity,
      nutrition: item.nutrition,
      total_grams: item.total_grams,
    });
  }

  // An item opens the item sheet when any of its flavours can have extras and some are on
  const itemHasExtras = item =>
    addons.length > 0 && (item.skus || []).some(sku => sku.addons_available);

  // The item sheet: { item, trigger, onAdded } while open
  const [sheet, setSheet] = useState(null);
  const openSheet = useCallback((item, trigger, onAdded) => {
    setSheet({ item, trigger, onAdded });
  }, []);
  function closeSheet(added) {
    const current = sheet;
    setSheet(null);
    if (added) current?.onAdded?.();
    // Back to the button that opened it, for keyboard users
    current?.trigger?.focus?.({ preventScroll: true });
  }

  const sections = useMemo(
    () =>
      categories.filter(cat =>
        isBuildCategory(cat)
          ? Boolean(mealBuilder)
          : Array.isArray(cat.items) && cat.items.length > 0
      ),
    [categories, mealBuilder]
  );

  const [activeHandle, setActiveHandle] = useState(null);
  const chipsRef = useRef(null);

  // The navbar and the sticky chips (one row on a phone, wrapping on desktop) cover the top of the
  // screen, so keyboard focus is told to stop below them
  const hasChips = !loading && !error && sections.length > 0;
  useEffect(() => {
    const chips = chipsRef.current;
    if (!chips) return;
    const root = document.documentElement;
    const update = () => {
      root.style.scrollPaddingTop = `${96 + chips.offsetHeight + 16}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(chips);
    return () => {
      observer.disconnect();
      root.style.scrollPaddingTop = "";
    };
  }, [hasChips]);

  // How far down the screen a section starts when its chip is clicked
  const getSectionOffset = useCallback(() => 96 + (chipsRef.current?.offsetHeight || 0) + 28, []);

  const scrollToSection = useCallback(
    (handle, behavior = "smooth") => {
      const el = document.getElementById(handle);
      if (!el) return;
      const top = el.getBoundingClientRect().top + window.scrollY - getSectionOffset();
      window.scrollTo({ top, behavior });
    },
    [getSectionOffset]
  );

  // Highlight the chip of the section being read: the last one to have reached the chips. At the
  // end of the page that is the last section, which may be too short to get there.
  useEffect(() => {
    if (!sections.length) return undefined;
    let frame = 0;

    const update = () => {
      frame = 0;
      const line = getSectionOffset() + 24;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const reached = atEnd
        ? sections
        : sections.filter(cat => {
            const el = document.getElementById(cat.handle);
            return el && el.getBoundingClientRect().top <= line;
          });
      setActiveHandle((reached.at(-1) ?? sections[0]).handle);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [getSectionOffset, sections]);

  // Keep the active chip in view on phones
  useEffect(() => {
    if (!activeHandle || !chipsRef.current) return;
    const chip = chipsRef.current.querySelector(`[data-chip="${activeHandle}"]`);
    if (!chip) return;
    const nav = chip.parentElement;
    nav.scrollTo({
      left: chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2,
      behavior: "smooth",
    });
  }, [activeHandle]);

  // /menu#brownie-bar lands on that board once the menu is in
  const hasSections = sections.length > 0;
  useEffect(() => {
    if (!hasSections || !hash) return undefined;
    const id = setTimeout(() => scrollToSection(decodeURIComponent(hash.slice(1)), "auto"), 60);
    return () => clearTimeout(id);
  }, [hasSections, hash, scrollToSection]);

  const statusBox =
    "mx-auto max-w-md rounded-[20px] bg-card p-6 text-center text-night shadow-[0_5px_0_var(--color-sns-cabin-dark)]";

  const renderBoard = cat => (
    <div key={cat.handle} className="mb-6">
      <section
        id={cat.handle}
        aria-labelledby={`${cat.handle}-title`}
        className="rounded-[20px] bg-card px-4 pb-2 pt-3 shadow-[0_5px_0_var(--color-sns-cabin-dark)] sm:px-6"
      >
        <h2
          id={`${cat.handle}-title`}
          className="sign-type m-0 mb-3 text-balance rounded-full border-[3px] border-card bg-cabin px-4 py-2.5 text-center text-[1.5rem] text-white"
        >
          <span aria-hidden="true">★ </span>
          {isBuildCategory(cat) && mealBuilder?.name
            ? mealBuilder.name
            : formatCategoryName(cat.name)}
          <span aria-hidden="true"> ★</span>
        </h2>
        {cat.description && (
          <p className="m-0 mb-1 text-center text-sm font-semibold leading-snug text-muted">
            {cat.description}
          </p>
        )}
        {isBuildCategory(cat) ? (
          <div className="py-3">
            <MealBuilder
              menu={menu}
              dietTagLegend={dietTagLegend}
              cartItems={cart.items}
              onAddToCart={addLine}
            />
          </div>
        ) : (
          <div>
            {cat.items.map(item => (
              <MenuItemCard
                key={`${cat.id}:${item.id}`}
                item={item}
                hasExtras={itemHasExtras(item)}
                onAddToCart={handleAddToCart}
                onOpenOptions={openSheet}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );

  return (
    <>
      <section aria-labelledby="menu-title" className="bg-milk">
        <div className="wrap pb-6 pt-8 md:pt-12">
          <h1 id="menu-title" className="sign-type m-0 text-[clamp(2.75rem,12vw,6rem)] text-night">
            {t("menu.title")}
          </h1>
          <p className="m-0 mt-3 max-w-[48ch] text-[17px] leading-normal text-night">
            {t("menu.subtitle")}
          </p>
        </div>
      </section>

      {loading && <MenuChipsSkeleton />}
      {hasChips && (
        <div
          ref={chipsRef}
          className="sticky top-24 z-30 bg-milk shadow-[0_1px_0_rgba(38,16,27,0.08)]"
        >
          <nav
            aria-label={t("menu.sections")}
            className="no-scrollbar wrap flex gap-2 overflow-x-auto py-3 md:flex-wrap md:overflow-visible"
          >
            {sections.map(cat => {
              const isActive = (activeHandle || sections[0].handle) === cat.handle;
              return (
                <a
                  key={cat.handle}
                  data-chip={cat.handle}
                  href={`#${cat.handle}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={event => {
                    event.preventDefault();
                    setActiveHandle(cat.handle);
                    scrollToSection(cat.handle);
                  }}
                  className={`shrink-0 whitespace-nowrap rounded-full border-2 px-4 py-1.5 text-[15px] font-bold transition-colors ${
                    isActive
                      ? "border-cabin bg-cabin text-white"
                      : "border-cabin/20 bg-card text-cabin hover:border-cabin/50"
                  }`}
                >
                  {formatCategoryName(cat.name).replace(/^The /, "")}
                </a>
              );
            })}
          </nav>
        </div>
      )}

      {/* The /menu page's one colour band: the raspberry board */}
      <section aria-label={t("menu.title")} className="bg-cabin pb-10 pt-8 md:pb-16 md:pt-10">
        <div className="wrap">
          {loading ? (
            <MenuSkeleton />
          ) : error ? (
            <div className={statusBox} role="alert">
              <p className="m-0 text-lg font-extrabold">{t("menu.error_title")}</p>
              {/* The API's message is for developers (it is logged); guests get our own wording */}
              <p className="m-0 mt-1 text-sm text-muted">{t("menu.error_body")}</p>
              <button type="button" onClick={reload} className="btn mt-4">
                {t("menu.try_again")}
              </button>
            </div>
          ) : !sections.length ? (
            <div className={statusBox}>
              <p className="m-0 text-lg font-extrabold">{t("menu.empty_title")}</p>
              <p className="m-0 mt-1 text-sm text-muted">{t("menu.empty_body")}</p>
            </div>
          ) : (
            <>
              {sections.map(renderBoard)}
              {(menuInfo?.dietary_note || menuInfo?.dietary_contact_note) && (
                <p className="m-0 mt-2 max-w-[70ch] text-sm leading-relaxed text-white/85">
                  {[menuInfo.dietary_note, menuInfo.dietary_contact_note].filter(Boolean).join(" ")}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      {sheet && (
        <ItemOptionsSheet
          key={sheet.item.id}
          item={sheet.item}
          addons={addons}
          onAdd={(sku, picked, quantity) => handleAddToCart(sheet.item, sku, picked, quantity)}
          onClose={closeSheet}
        />
      )}
    </>
  );
}
