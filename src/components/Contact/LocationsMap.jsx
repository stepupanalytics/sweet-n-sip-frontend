import { useEffect, useRef, useState } from "react";
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  useAdvancedMarkerRef,
  useMap,
} from "@vis.gl/react-google-maps";
import { LuArrowUpRight } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { Google_Maps_API_Key } from "../../utils/constants";

// Advanced markers need a map ID; swap in your own from Google Maps Platform > Map Management if you want custom map styling
const GOOGLE_MAPS_MAP_ID = "DEMO_MAP_ID";

const MAP_SIZE_CLASSES = "h-64 sm:h-80 w-full rounded-2xl";
const FOCUSED_ZOOM = 15;

function getBoundsForLocations(locations) {
  const lats = locations.map(loc => loc.coords.lat);
  const lngs = locations.map(loc => loc.coords.lng);

  return {
    north: Math.max(...lats),
    south: Math.min(...lats),
    east: Math.max(...lngs),
    west: Math.min(...lngs),
    // Extra top padding leaves room for the pins, which extend upward from their point
    padding: { top: 70, right: 50, bottom: 40, left: 50 },
  };
}

// Pans and zooms to the active location each time a card or pin is clicked
function MapFocusController({ position, focusRequest }) {
  const map = useMap();

  useEffect(() => {
    if (!map || focusRequest === 0) return;
    map.setZoom(FOCUSED_ZOOM);
    map.panTo(position);
  }, [map, position, focusRequest]);

  return null;
}

function LocationMarker({ location, number, isActive, isInfoOpen, onSelect, onCloseInfo }) {
  const { t } = useTranslation();
  const [markerRef, marker] = useAdvancedMarkerRef();
  const pinColorClasses = isActive ? "bg-[#1b382b]" : "bg-[#c96d53]";

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={location.coords}
        title={location.name}
        zIndex={isActive ? 10 : 1}
        onClick={onSelect}
      >
        <div
          className={`flex origin-bottom cursor-pointer flex-col items-center transition-transform duration-300 ${
            isActive ? "scale-125" : "hover:scale-110"
          }`}
        >
          <span
            className={`rounded-full border-2 border-white px-2.5 py-1 text-[11px] font-bold tracking-wider text-white shadow-lg ${pinColorClasses} ${
              isActive ? "ring-2 ring-[#c96d53]" : ""
            }`}
          >
            0{number}
          </span>
          <span
            className={`-mt-1.5 h-2.5 w-2.5 rotate-45 border-r-2 border-b-2 border-white ${pinColorClasses}`}
          />
        </div>
      </AdvancedMarker>

      {isActive && isInfoOpen && (
        <InfoWindow
          anchor={marker}
          shouldFocus={false}
          onCloseClick={onCloseInfo}
          headerContent={
            <span className="font-editorial text-base text-[#1b382b]">{location.name}</span>
          }
        >
          <div className="text-xs text-[#19201c]/80 font-light">
            <p className="font-medium text-[#1b382b]">{location.address}</p>
            <p className="text-[11px] text-[#19201c]/60">{location.postalCode}</p>
            <a
              href={location.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#c96d53] transition hover:text-[#1b382b]"
            >
              <span>{t("contactSection.directions", { defaultValue: "Directions" })}</span>
              <LuArrowUpRight size={12} />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export default function LocationsMap({ locations, activeIndex, focusRequest, onSelect }) {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [dismissedFocusRequest, setDismissedFocusRequest] = useState(0);
  const isInfoOpen = focusRequest > dismissedFocusRequest;

  // Every Google map initialisation is a billed load, so only create it once the visitor scrolls close
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={t("contactSection.mapTitle", { defaultValue: "Mima Restaurant location map" })}
    >
      {isNearViewport ? (
        <APIProvider apiKey={Google_Maps_API_Key}>
          <GoogleMap
            mapId={GOOGLE_MAPS_MAP_ID}
            defaultBounds={getBoundsForLocations(locations)}
            gestureHandling="cooperative"
            disableDefaultUI
            zoomControl
            fullscreenControl
            clickableIcons={false}
            className={`${MAP_SIZE_CLASSES} overflow-hidden`}
          >
            {locations.map((loc, index) => (
              <LocationMarker
                key={loc.id}
                location={loc}
                number={index + 1}
                isActive={activeIndex === index}
                isInfoOpen={isInfoOpen}
                onSelect={() => onSelect(index)}
                onCloseInfo={() => setDismissedFocusRequest(focusRequest)}
              />
            ))}
            <MapFocusController
              position={locations[activeIndex].coords}
              focusRequest={focusRequest}
            />
          </GoogleMap>
        </APIProvider>
      ) : (
        <div className={`${MAP_SIZE_CLASSES} bg-[#1b382b]/5`} />
      )}
    </div>
  );
}
