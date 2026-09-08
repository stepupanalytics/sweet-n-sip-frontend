import { useState } from "react";
import { LuArrowUpRight, LuClock, LuMail, LuMapPin, LuPhone, LuSparkles } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import {
  Mima_Locations,
  Restaurant_Email,
  Restaurant_KVK,
  Restaurant_Name,
} from "../../utils/constants";

const locationCardDetails = [
  {
    id: "west",
    name: "Mima | West",
    address: "Jan Pieter Heijestraat 180",
    postalCode: "1054 MN Amsterdam",
    phone: "+31 20 237 3630",
    phoneClean: "+3120 2373630",
    email: "info@mimafood.nl",
    mapsUrl: "https://maps.google.com/?q=Mima+West+Amsterdam",
    image: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    vibeTag: "West • Oud-West",
    hours: "Monday - Sunday\n11.30 - 21.30",
    highlight: "Daily Fresh Mezze & Sunlit Tables",
  },
  {
    id: "depijp",
    name: "Mima | De Pijp",
    address: "Ceintuurbaan 326",
    postalCode: "1075 GM Amsterdam",
    phone: "+31 20 223 6980",
    phoneClean: "+3120 2236980",
    email: "info@mimafood.nl",
    mapsUrl: "https://maps.google.com/?q=Mima+De+Pijp+Amsterdam",
    image: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    vibeTag: "De Pijp Quarter",
    hours: "Monday - Sunday\n11.30 - 21.30",
    highlight: "Warm Ambient Dining Room",
  },
  {
    id: "zuidas",
    name: "Mima | Zuidas",
    address: "Arnold Schönberglaan 7",
    postalCode: "1082 MJ Amsterdam",
    phone: "+31 20 261 4879",
    phoneClean: "+3120 2614879",
    email: "info@mimafood.nl",
    mapsUrl: "https://maps.google.com/?q=Mima+Zuidas+Amsterdam",
    image: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    vibeTag: "Financial Mile",
    hours: "Monday - Sunday\n11.30 - 21.30",
    highlight: "Quick Fresh Feasts & Express Lunch",
  },
];

export default function Contact() {
  const { t } = useTranslation();
  const [activeLocationIndex, setActiveLocationIndex] = useState(0);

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
                onClick={() => setActiveLocationIndex(index)}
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
          <iframe
            title={t("contactSection.mapTitle", { defaultValue: "Mima Restaurant location map" })}
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d38978.43555231718!2d4.850406856037041!3d52.35515234988451!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47c609e2cb039d99%3A0x6b82531e217596ad!2sMima!5e0!3m2!1sen!2snl!4v1710000000000!5m2!1sen!2snl"
            className="h-64 sm:h-80 w-full rounded-2xl border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
