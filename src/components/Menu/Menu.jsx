import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Restaurant_Name } from "../../utils/constants";
import { useMenu } from "../../hooks/useMenu";
import { useCart } from "../../context/CartContext";
import { BUILD_CATEGORY_HANDLE, formatCategoryName } from "../../utils/mealBuilder";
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
    setActiveCategoryId,
    selectedCategoryTab,
    loading,
    error,
    menuUnavailable,
    reload,
  } = useMenu();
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

  // Single items (mezze, soup, dessert, drink, add-on or sauce on its own): never carry a build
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

  const isBuildTab = selectedCategoryTab?.handle === BUILD_CATEGORY_HANDLE;

  return (
    <section
      className="relative min-h-screen overflow-hidden bg-(--color-component-background) px-3.5 py-8 sm:px-6 sm:py-12 md:px-8 lg:px-10 lg:py-16"
      id="menu"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 top-14 h-48 w-48 sm:h-64 sm:w-64 rounded-full bg-(--color-text-highlight)/20 blur-3xl" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <header className="mx-auto mb-6 max-w-2xl text-center sm:mb-8 sm:max-w-4xl md:mb-10 md:max-w-5xl">
          <h1 className="text-xs font-semibold uppercase tracking-[0.2em] text-(--color-text-highlight) sm:text-sm md:text-base sm:tracking-[0.24em]">
            {t("menu.eyebrow", { defaultValue: "Menu" })} {Restaurant_Name}
          </h1>
          <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-(--color-text-main) sm:mt-3 sm:text-3xl md:text-4xl lg:text-5xl leading-tight">
            {t("menu.title", { defaultValue: "Mediterranean Classics, Crafted Fresh Daily" })}
          </h2>
        </header>

        {/* Location Selector (West, De Pijp, Zuidas) */}
        <LocationSelector
          locations={locations}
          selectedLocation={selectedLocation}
          onSelectLocation={handleSelectLocation}
        />

        {loading ? (
          <MenuSkeleton />
        ) : menuUnavailable ? (
          <div className="mx-auto max-w-md rounded-2xl border border-(--color-highlight)/20 bg-(--color-background)/70 p-6 text-center text-(--color-text-main)">
            <p className="mb-2 font-semibold text-(--color-highlight)">
              {t("menu.being_set_up_title", { defaultValue: "Our menu is being set up" })}
            </p>
            <p className="mb-4 text-sm opacity-80">
              {t("menu.being_set_up", { defaultValue: "Please try again a little later." })}
            </p>
            <button
              type="button"
              onClick={reload}
              className="cursor-pointer rounded-xl bg-(--color-highlight) px-4 py-2 text-sm font-semibold text-(--color-background) transition hover:opacity-90"
            >
              {t("menu.try_again", { defaultValue: "Try Again" })}
            </button>
          </div>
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
            <p className="text-lg font-medium">
              No menu items available for this location at the moment.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-8">
            <aside className="order-1 min-w-0 max-w-full sm:overflow-hidden lg:w-fit lg:overflow-visible">
              <div className="flex flex-nowrap gap-2.5 overflow-x-auto sm:gap-3 lg:sticky lg:top-28 lg:flex-col lg:gap-2 lg:overflow-visible">
                {categories.map(cat => {
                  const isActive = selectedCategoryTab?.handle === cat.handle;
                  return (
                    <button
                      key={cat.handle}
                      type="button"
                      onClick={() => setActiveCategoryId(cat.handle)}
                      className={`w-fit shrink-0 cursor-pointer rounded-xl border border-transparent px-4 py-2.5 text-left text-sm font-semibold transition-all duration-200 sm:px-5 lg:w-full lg:shrink lg:rounded-2xl lg:px-4 lg:py-3 ${
                        isActive
                          ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) md:shadow-[0_12px_20px_rgba(87,16,32,0.2)]"
                          : "border-(--color-highlight)/14 bg-(--color-background)/55 text-(--color-text-main)/86 hover:border-(--color-highlight)/30 hover:bg-(--color-background) hover:text-(--color-highlight)"
                      }`}
                    >
                      {formatCategoryName(cat.name)}
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="order-2 min-w-0">
              <h3 className="mb-4 border-b border-(--color-highlight)/14 pb-2 text-2xl font-semibold text-(--color-text-main) lg:mb-6">
                {isBuildTab && mealBuilder?.name
                  ? mealBuilder.name
                  : formatCategoryName(selectedCategoryTab?.name)}
              </h3>

              {isBuildTab && mealBuilder ? (
                <MealBuilder
                  menu={menu}
                  dietTagLegend={dietTagLegend}
                  cartItems={cart.items}
                  onAddToCart={addLine}
                />
              ) : isBuildTab || !selectedCategoryTab?.items?.length ? (
                <div className="rounded-xl border border-(--color-highlight)/10 bg-(--color-background)/40 p-8 text-center text-(--color-text-main)/80">
                  <p className="text-sm">No items found in this section.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-2">
                  {selectedCategoryTab.items.map(item => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      dietTagLegend={dietTagLegend}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
              )}

              {(menuInfo?.dietary_note || menuInfo?.dietary_contact_note) && (
                <p className="m-0 mt-5 text-center text-xs leading-relaxed text-(--color-text-main)/60 lg:mt-6">
                  {[menuInfo.dietary_note, menuInfo.dietary_contact_note].filter(Boolean).join(" ")}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Confirmation Modal before switching location if cart contains items */}
      {pendingLocation && (
        <LocationSwitchModal
          isOpen={Boolean(pendingLocation)}
          currentLocation={selectedLocation}
          targetLocation={pendingLocation}
          onConfirm={handleConfirmLocationSwitch}
          onCancel={handleCancelLocationSwitch}
        />
      )}
    </section>
  );
}
