import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuMapPin, LuClock, LuPhone, LuCircleAlert, LuCheck } from "react-icons/lu";
import { useCart } from "../../context/CartContext";

export default function LocationSelector({ locations = [], selectedLocation, onSelectLocation }) {
  const { t } = useTranslation();
  const { itemCount } = useCart();
  const [pendingLocation, setPendingLocation] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  if (!locations || locations.length === 0) {
    return null;
  }

  function handleLocationClick(loc) {
    if (loc.id === selectedLocation?.id) return;

    if (itemCount > 0) {
      setPendingLocation(loc);
      setShowConfirmModal(true);
    } else {
      onSelectLocation(loc);
    }
  }

  function handleConfirmSwitch() {
    if (pendingLocation) {
      onSelectLocation(pendingLocation);
      setPendingLocation(null);
    }
    setShowConfirmModal(false);
  }

  function handleCancelSwitch() {
    setPendingLocation(null);
    setShowConfirmModal(false);
  }

  return (
    <div className="mb-8 w-full">
      {/* Location Selection Pills / Tabs */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {locations.map(loc => {
            const isSelected =
              loc.id === selectedLocation?.id || loc.slug === selectedLocation?.slug;
            return (
              <button
                key={loc.id || loc.slug}
                type="button"
                id={`location-tab-${loc.slug || loc.id}`}
                onClick={() => handleLocationClick(loc)}
                className={`group relative flex cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all duration-200 sm:px-6 sm:py-3 ${
                  isSelected
                    ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) shadow-[0_8px_20px_rgba(87,16,32,0.2)]"
                    : "border-(--color-highlight)/15 bg-(--color-background)/60 text-(--color-text-main)/85 hover:border-(--color-highlight)/35 hover:bg-(--color-background) hover:text-(--color-highlight)"
                }`}
              >
                <LuMapPin
                  className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    isSelected ? "text-(--color-background)" : "text-(--color-highlight)"
                  }`}
                />
                <span className="text-sm font-bold tracking-tight sm:text-base">{loc.name}</span>
                {isSelected && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/20 text-xs">
                    <LuCheck className="h-3 w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Location Details Strip */}
        {selectedLocation && (
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-xl border border-(--color-highlight)/12 bg-(--color-background)/45 px-4 py-2 text-xs text-(--color-text-main)/80 backdrop-blur-xs sm:text-sm">
            {selectedLocation.address && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <LuMapPin className="h-3.5 w-3.5 text-(--color-highlight) shrink-0" />
                <span>
                  {selectedLocation.address}
                  {selectedLocation.postal_code ? `, ${selectedLocation.postal_code}` : ""}{" "}
                  {selectedLocation.city || "Amsterdam"}
                </span>
              </span>
            )}

            {selectedLocation.hours && (
              <span className="inline-flex items-center gap-1.5 text-(--color-text-main)/75">
                <LuClock className="h-3.5 w-3.5 text-(--color-highlight) shrink-0" />
                <span>{selectedLocation.hours}</span>
              </span>
            )}

            {selectedLocation.phone && (
              <a
                href={`tel:${selectedLocation.phone}`}
                className="inline-flex items-center gap-1.5 font-medium text-(--color-highlight) transition-opacity hover:opacity-80"
              >
                <LuPhone className="h-3.5 w-3.5 shrink-0" />
                <span>{selectedLocation.phone}</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Cart Reset Confirmation Modal on Location Change */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="location-modal-title"
            className="w-full max-w-md rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 mb-4">
              <LuCircleAlert className="h-6 w-6" />
            </div>

            <h3
              id="location-modal-title"
              className="text-center text-lg font-bold text-(--color-text-main) sm:text-xl"
            >
              {t("location.switch_modal_title", { defaultValue: "Switch Restaurant Location?" })}
            </h3>

            <p className="mt-2 text-center text-sm leading-relaxed text-(--color-text-main)/80">
              {t("location.switch_modal_desc", {
                currentLocation: selectedLocation?.name || "current location",
                newLocation: pendingLocation?.name || "new location",
                defaultValue: `Your cart contains items from ${selectedLocation?.name || "your current location"}. Switching to ${pendingLocation?.name || "a new location"} will clear your cart because menu items and availability are specific to each location.`,
              })}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCancelSwitch}
                className="w-full cursor-pointer rounded-xl border border-(--color-highlight)/20 bg-transparent px-4 py-2.5 text-sm font-semibold text-(--color-text-main) transition hover:bg-black/5 sm:w-auto"
              >
                {t("location.cancel", { defaultValue: "Cancel" })}
              </button>
              <button
                type="button"
                onClick={handleConfirmSwitch}
                className="w-full cursor-pointer rounded-xl bg-(--color-highlight) px-4 py-2.5 text-sm font-semibold text-(--color-background) shadow-md transition hover:opacity-90 sm:w-auto"
              >
                {t("location.switch_confirm", { defaultValue: "Switch & Clear Cart" })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
