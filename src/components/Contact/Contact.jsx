import { useState } from "react";
import { LuArrowUpRight, LuClock, LuMail, LuMapPin, LuPhone, LuSparkles } from "react-icons/lu";
import LocationsMap from "./LocationsMap";
import {
  Mima_Locations,
  Restaurant_Email,
  Restaurant_KVK,
  Restaurant_Name,
} from "../../utils/constants";

// Card-only presentation details; address, phone, maps link and coords come from the official Mima_Locations
const locationCardExtras = {
  west: {
    name: "Mima | West",
    phoneClean: "+3120 2373630",
    email: "info@mimafood.nl",
    image: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    vibeTag: "West • Oud-West",
    hours: "Monday - Sunday\n11.30 - 21.30",
    highlight: "Daily Fresh Mezze & Sunlit Tables",
  },
  depijp: {
    name: "Mima | De Pijp",
    phoneClean: "+3120 2236980",
    email: "info@mimafood.nl",
    image: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    vibeTag: "De Pijp Quarter",
    hours: "Monday - Sunday\n11.30 - 21.30",
    highlight: "Warm Ambient Dining Room",
  },
  zuidas: {
    name: "Mima | Zuidas",
    phoneClean: "+3120 2614879",
    email: "info@mimafood.nl",
    image: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    vibeTag: "Financial Mile",
    hours: "Monday - Sunday\n11.30 - 21.30",
    highlight: "Quick Fresh Feasts & Express Lunch",
  },
};

const locationCardDetails = Mima_Locations.map(loc => ({ ...loc, ...locationCardExtras[loc.id] }));

export default function Contact() {
  const [activeLocationIndex, setActiveLocationIndex] = useState(0);
  // Bumped on every card/pin click so the map re-focuses even when the same location is picked again
  const [mapFocusRequest, setMapFocusRequest] = useState(0);

  const selectLocation = index => {
    setActiveLocationIndex(index);
    setMapFocusRequest(count => count + 1);
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#f7f3ec] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 border-t border-[#1b382b]/8"
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Visual Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1b382b]/15 bg-[#1b382b]/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1b382b]">
            <LuSparkles size={12} className="text-[#c96d53]" />
            Locations • {Restaurant_Name}
          </span>

          <h2 className="mt-3.5 font-editorial text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#1b382b] leading-[1.08]">
            Visit Us Across Amsterdam
          </h2>
        </div>

        {/* 3 Visual Destination Image Cards */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {locationCardDetails.map((loc, index) => {
            const isSelected = activeLocationIndex === index;

            return (
              <div
                key={loc.id}
                onClick={() => selectLocation(index)}
                className={`group cursor-pointer overflow-hidden rounded-3xl border bg-white shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between ${
                  isSelected ? "border-[#1b382b]/40 ring-2 ring-[#c96d53]" : "border-[#1b382b]/10"
                }`}
              >
                {/* Image Cover */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[#1b382b]">
                  <img
                    src={loc.image}
                    alt={loc.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />

                  <span className="absolute top-3 left-3 rounded-full bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#f7f3ec] backdrop-blur-md border border-white/20">
                    {loc.vibeTag}
                  </span>

                  <span className="absolute top-3 right-3 rounded-full bg-[#c96d53] px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                    0{index + 1}
                  </span>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="font-editorial text-xl sm:text-2xl text-[#f2d5bb] font-normal block leading-tight">
                      {loc.name}
                    </span>
                    <span className="text-[11px] text-white/85 font-light mt-0.5 block">
                      {loc.highlight}
                    </span>
                  </div>
                </div>

                {/* Quick Info & Actions */}
                <div className="p-4 sm:p-5 flex items-center justify-between border-t border-[#1b382b]/8">
                  <div className="text-xs text-[#19201c]/80 font-light">
                    <p className="font-medium text-[#1b382b]">{loc.address}</p>
                    <p className="text-[11px] text-[#19201c]/60">{loc.postalCode}</p>
                  </div>

                  <a
                    href={loc.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1b382b]/8 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1b382b] transition hover:bg-[#1b382b] hover:text-[#f7f3ec]"
                  >
                    <span>Maps</span>
                    <LuArrowUpRight size={12} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Amsterdam Interactive Map Container */}
        <div className="mt-8 sm:mt-12 overflow-hidden rounded-3xl border border-[#1b382b]/10 bg-white shadow-md p-2">
          <LocationsMap
            locations={locationCardDetails}
            activeIndex={activeLocationIndex}
            focusRequest={mapFocusRequest}
            onSelect={selectLocation}
          />
        </div>
      </div>
    </section>
  );
}
