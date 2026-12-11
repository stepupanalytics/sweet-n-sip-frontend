import { useState, useCallback, useEffect, useMemo, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useMenu } from "../../hooks/useMenu";
import { useCart } from "../../context/CartContext";
import { formatCategoryName, isBuildCategory } from "../../utils/mealBuilder";
import MenuItemCard from "./MenuItemCard";
import MealBuilder from "./MealBuilder";
import MenuSkeleton from "./MenuSkeleton";
import LocationSelector from "./LocationSelector";
import LocationSwitchModal from "./LocationSwitchModal";

export default function Menu() {
  const { t } = useTranslation();
  const {
    locations,
    selectedLocation,
    changeLocation,
    menu,
    categories,
    mealBuilder,
    dietTagLegend,
    menuInfo,
    loading,
    error,
    menuUnavailable,
    usingFallback,
    reload,
  } = useMenu();
  const { hash } = useLocation();
  const { addToCart, setCartLocationId, clearCart, cart } = useCart();
  const [pendingLocation, setPendingLocation] = useState(null);

  const handleSelectLocation = useCallback(
    targetLoc => {
      if (!targetLoc || targetLoc.id === selectedLocation?.id) return;

      if (cart.items.length > 0) {
        setPendingLocation(targetLoc);
      } else {
        changeLocation(targetLoc);
      }
    },
    [cart.items.length, selectedLocation?.id, changeLocation]
  );

  const handleConfirmLocationSwitch = useCallback(() => {
    if (pendingLocation) {
      clearCart();
      changeLocation(pendingLocation);
      setPendingLocation(null);
    }
  }, [pendingLocation, clearCart, changeLocation]);

  const handleCancelLocationSwitch = useCallback(() => {
    setPendingLocation(null);
  }, []);

  function addLine(line) {
    if (selectedLocation?.id && !cart.location_id) {
      setCartLocationId(selectedLocation.id, false);
    }
    return addToCart(line);
  }

  // Single items: never carry a build
  function handleAddToCart(item) {
    return addLine({
      product_id: item.id,
      variant_id: item.variant_id,
      handle: item.handle,
      title: item.name,
      unit_price: Number(item.price),
      nutrition: item.nutrition,
      total_grams: item.total_grams,
    });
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
  const buildSections = sections.filter(isBuildCategory);
  const boardSections = sections.filter(cat => !isBuildCategory(cat));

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
      root.style.scrollPaddingTop = `${64 + chips.offsetHeight + 16}px`;
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(chips);
    return () => {
      observer.disconnect();
      root.style.scrollPaddingTop = "";
    };
  }, [hasChips]);

  const scrollToSection = useCallback((handle, behavior = "smooth") => {
    const el = document.getElementById(handle);
    if (!el) return;
    const offset = 64 + (chipsRef.current?.offsetHeight || 0) + 28;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset, behavior });
  }, []);

  // Highlight the chip of the section being read
  useEffect(() => {
    if (!sections.length) return undefined;
    const observer = new IntersectionObserver(
      entries => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveHandle(visible[0].target.id);
      },
      { rootMargin: "-140px 0px -55% 0px" }
    );
    sections.forEach(cat => {
      const el = document.getElementById(cat.handle);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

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

  // inline-block keeps WebKit from splitting a board across columns; the top
  // padding leaves room for the ribbon, which would be clipped at a column top
  const renderBoard = cat => (
    <div key={cat.handle} className="mb-6 inline-block w-full break-inside-avoid align-top">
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
                key={item.id}
                item={item}
                dietTagLegend={dietTagLegend}
                onAddToCart={usingFallback ? undefined : handleAddToCart}
                orderingDisabled={usingFallback}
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
            {usingFallback ? t("menu.subtitle_offline") : t("menu.subtitle")}
          </p>

          {locations.length > 1 && (
            <div className="mt-6 max-w-md">
              <LocationSelector
                locations={locations}
                selectedLocation={selectedLocation}
                onSelectLocation={handleSelectLocation}
              />
            </div>
          )}
        </div>
      </section>

      {hasChips && (
        <div
          ref={chipsRef}
          className="sticky top-16 z-30 bg-milk shadow-[0_1px_0_rgba(38,16,27,0.08)]"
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
          ) : menuUnavailable ? (
            <div className={statusBox}>
              <p className="m-0 text-lg font-extrabold">{t("menu.being_set_up_title")}</p>
              <p className="m-0 mt-1 text-sm text-muted">{t("menu.being_set_up")}</p>
              <button type="button" onClick={reload} className="btn mt-4">
                {t("menu.try_again")}
              </button>
            </div>
          ) : error ? (
            <div className={statusBox} role="alert">
              <p className="m-0 text-lg font-extrabold">{t("menu.error_title")}</p>
              <p className="m-0 mt-1 text-sm text-muted">{error.message || t("menu.error_body")}</p>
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
              {buildSections.map(renderBoard)}
              <div className="gap-8 md:columns-2">{boardSections.map(renderBoard)}</div>
              {(menuInfo?.dietary_note || menuInfo?.dietary_contact_note) && (
                <p className="m-0 mt-2 max-w-[70ch] text-sm leading-relaxed text-white/85">
                  {[menuInfo.dietary_note, menuInfo.dietary_contact_note].filter(Boolean).join(" ")}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      {pendingLocation && (
        <LocationSwitchModal
          isOpen={Boolean(pendingLocation)}
          currentLocation={selectedLocation}
          targetLocation={pendingLocation}
          onConfirm={handleConfirmLocationSwitch}
          onCancel={handleCancelLocationSwitch}
        />
      )}
    </>
  );
}
