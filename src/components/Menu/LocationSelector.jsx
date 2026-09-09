import { LuMapPin, LuClock, LuPhone, LuCheck } from "react-icons/lu";

export default function LocationSelector({ locations = [], selectedLocation, onSelectLocation }) {
  if (!locations || locations.length === 0) {
    return null;
  }

  function handleLocationClick(loc) {
    if (loc.id === selectedLocation?.id) return;
    onSelectLocation(loc);
  }

  return (
    <div className="mb-6 sm:mb-8 w-full">
      {/* Location Selection Pills / Tabs */}
      <div className="flex flex-col items-center gap-2.5 sm:gap-3">
        <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:gap-3">
          {locations.map(loc => {
            const isSelected =
              loc.id === selectedLocation?.id || loc.slug === selectedLocation?.slug;
            return (
              <button
                key={loc.id || loc.slug}
                type="button"
                id={`location-tab-${loc.slug || loc.id}`}
                onClick={() => handleLocationClick(loc)}
                className={`group relative flex cursor-pointer items-center justify-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-all duration-200 sm:px-5 sm:py-2.5 md:px-6 md:py-3 sm:text-sm ${
                  isSelected
                    ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) shadow-[0_8px_20px_rgba(87,16,32,0.2)]"
                    : "border-(--color-highlight)/15 bg-(--color-background)/60 text-(--color-text-main)/85 hover:border-(--color-highlight)/35 hover:bg-(--color-background) hover:text-(--color-highlight)"
                }`}
              >
                <LuMapPin
                  className={`h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                    isSelected ? "text-(--color-background)" : "text-(--color-highlight)"
                  }`}
                />
                <span className="text-xs font-bold tracking-tight sm:text-sm md:text-base">
                  {loc.name}
                </span>
                {isSelected && (
                  <span className="flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full bg-white/20 text-[10px] sm:text-xs">
                    <LuCheck className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Location Details Strip */}
        {selectedLocation && (
          <div className="mt-1 sm:mt-2 flex max-w-full flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1.5 sm:gap-y-2 rounded-xl border border-(--color-highlight)/12 bg-(--color-background)/45 px-3 sm:px-4 py-2 text-center text-xs text-(--color-text-main)/80 backdrop-blur-xs sm:text-sm">
            {selectedLocation.address && (
              <span className="inline-flex items-center gap-1.5 font-medium">
                <LuMapPin className="h-3.5 w-3.5 text-(--color-highlight) shrink-0" />
                <span className="break-words">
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
    </div>
  );
}
