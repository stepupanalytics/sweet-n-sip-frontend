import { useState } from "react";
import {
  LuCookingPot,
  LuHeartHandshake,
  LuLeaf,
  LuPlay,
  LuSparkles,
  LuUtensils,
  LuVolume2,
  LuVolumeX,
} from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { Restaurant_Name } from "../../utils/constants";

const culinaryStories = [
  {
    id: "mezze",
    tag: "Daily Fresh",
    title: "Artisanal Mezze",
    subtitle: "Stone-ground tahini, crispy chickpeas & sumac",
    image: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    details:
      "Prepared fresh every morning using authentic cold-pressed olive oil and heirloom spices.",
  },
  {
    id: "falafel",
    tag: "Secret Recipe",
    title: "Golden Herb Falafel",
    subtitle: "Fresh herbs, warm za'atar & pickled turnips",
    image: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    details: "Crispy on the exterior, light and fragrant inside. 100% plant-based and wholesome.",
  },
  {
    id: "ambience",
    tag: "Atmosphere",
    title: "Sanctuary of Warmth",
    subtitle: "Sunlit dining rooms across Amsterdam",
    image: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    details:
      "An intimate oasis designed for leisurely lunches, lively dinner tables, and shared moments.",
  },
  {
    id: "bowls",
    tag: "Signature Dish",
    title: "Mediterranean Feasts",
    subtitle: "Grilled delicacies & vibrant seasonal salads",
    image: "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg",
    details:
      "Generous, colorful plates celebrating the rich biodiversity of Eastern Mediterranean shores.",
  },
];

const pillarsList = [
  {
    number: "01",
    icon: LuLeaf,
    title: "100% Wholesome Living",
    subtitle: "No compromises on flavor",
    desc: "Food that nourishes your body and exhilarates your taste buds. Zero preservatives, only vibrant, natural produce.",
    image: "/mima-images/642d2925480f67381d40c6fe_Mima-173_crop_websafe-p-1080.jpg",
  },
  {
    number: "02",
    icon: LuCookingPot,
    title: "Generous Heritage Recipes",
    subtitle: "Secret family formulas",
    desc: "From our velvety signature hummus to spiced herb rubs, each recipe has been refined across generations.",
    image: "/mima-images/642d2648a355e81c6d988176_Mima-256_websafe-p-800.jpg",
  },
  {
    number: "03",
    icon: LuHeartHandshake,
    title: "Warm Shared Hospitality",
    subtitle: "Tables made for connection",
    desc: "In Mediterranean culture, food is the universal language of love. Come as guests, leave as lifelong Mima family.",
    image: "/mima-images/d03e52b3c8af19d8fa8222e23efd9cfa.jpeg",
  },
];

export default function About() {
  const { t } = useTranslation();
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const [isVideoMuted, setIsVideoMuted] = useState(true);

  const translatedSignatureTouches = t("about.signatureTouches", { returnObjects: true });
  const signatureTouches = Array.isArray(translatedSignatureTouches)
    ? translatedSignatureTouches
    : [
        "Stone-Ground Tahini",
        "Daily Baked Pita",
        "Cold-Pressed Olive Oil",
        "Fresh Mint & Sumac",
        "Handcrafted Pickles",
      ];

  const currentMedia = culinaryStories[activeMediaIndex];

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#f7f3ec] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24"
    >
      {/* Background Ambience Accents */}
      <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#1b382b]/5 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-[#c96d53]/8 blur-3xl" />

      <div className="relative mx-auto w-full max-w-7xl">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1b382b]/15 bg-[#1b382b]/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1b382b]">
            <LuSparkles size={12} className="text-[#c96d53]" />
            {t("about.eyebrow")} • {Restaurant_Name}
          </span>

          <h2 className="mt-3.5 font-editorial text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#1b382b] leading-[1.08]">
            {t("about.heading")}
          </h2>

          <p className="mt-3 text-sm sm:text-base text-[#19201c]/75 max-w-xl mx-auto font-light">
            Where Eastern Mediterranean culinary heritage meets Amsterdam's vibrant lifestyle.
            Crafted with passion, fresh herbs, and wholesome integrity.
          </p>
        </div>

        {/* 4-Card Interactive Visual Mosaic (Eliminates mobile text fatigue!) */}
        <div className="mt-10 sm:mt-14">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#1b382b]/60">
              Visual Journey • Tap to Explore
            </span>
            <span className="text-[10px] font-semibold text-[#c96d53] uppercase tracking-wider">
              {activeMediaIndex + 1} of {culinaryStories.length}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {culinaryStories.map((item, idx) => {
              const isSelected = activeMediaIndex === idx;

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveMediaIndex(idx)}
                  className={`group relative cursor-pointer overflow-hidden rounded-2xl sm:rounded-3xl aspect-[3/4] bg-[#1b382b] shadow-sm transition-all duration-500 hover:-translate-y-1 hover:shadow-xl ${
                    isSelected
                      ? "ring-3 ring-[#c96d53] shadow-lg scale-[1.02]"
                      : "opacity-85 hover:opacity-100"
                  }`}
                >
                  {item.video ? (
                    <video
                      src={item.video}
                      autoPlay
                      loop
                      muted={isVideoMuted}
                      playsInline
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/90 via-[#1b382b]/30 to-transparent" />

                  {/* Top Pill Tag */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#f7f3ec] backdrop-blur-md border border-white/20">
                      {item.tag}
                    </span>

                    {item.video && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          setIsVideoMuted(!isVideoMuted);
                        }}
                        className="h-6 w-6 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white border border-white/20 hover:bg-black/60 transition"
                      >
                        {isVideoMuted ? <LuVolumeX size={11} /> : <LuVolume2 size={11} />}
                      </button>
                    )}
                  </div>

                  {/* Bottom Captions */}
                  <div className="absolute bottom-3 inset-x-3 text-white">
                    <p className="font-editorial text-sm sm:text-base font-normal text-[#f2d5bb] leading-tight">
                      {item.title}
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-white/70 truncate font-light mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Visual Story Snapshot Card */}
          <div className="mt-4 rounded-2xl border border-[#1b382b]/10 bg-white/80 p-4 sm:p-5 backdrop-blur-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1b382b] text-[#f2d5bb] text-xs font-bold">
                0{activeMediaIndex + 1}
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1b382b]">
                  {currentMedia.title} — {currentMedia.subtitle}
                </p>
                <p className="text-xs text-[#19201c]/70 font-light mt-0.5">
                  {currentMedia.details}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#c96d53]">
                <LuSparkles size={12} />
                Fresh Daily in Amsterdam
              </span>
            </div>
          </div>
        </div>

        {/* 3 Luxury Pillars: Interactive Tabs with Rich Storytelling */}
        <div className="mt-14 sm:mt-18 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Interactive Pillar Cards */}
          <div className="lg:col-span-7 flex flex-col gap-3.5">
            <div className="mb-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#c96d53]">
                Our Philosophy
              </span>
              <h3 className="mt-1.5 font-editorial text-2xl sm:text-3xl lg:text-4xl font-light text-[#1b382b]">
                Crafted With Purpose, Shared With Love
              </h3>
            </div>

            {pillarsList.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isPillarActive = activePillarIndex === idx;

              return (
                <div
                  key={pillar.number}
                  onClick={() => setActivePillarIndex(idx)}
                  className={`group cursor-pointer rounded-2xl sm:rounded-3xl border p-5 sm:p-6 backdrop-blur-xs transition-all duration-400 ${
                    isPillarActive
                      ? "border-[#1b382b]/30 bg-white shadow-md -translate-y-0.5"
                      : "border-[#1b382b]/10 bg-white/60 hover:bg-white/90 hover:shadow-xs"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-colors duration-300 ${
                        isPillarActive
                          ? "bg-[#1b382b] text-[#f2d5bb] shadow-sm"
                          : "bg-[#1b382b]/8 text-[#1b382b] group-hover:bg-[#1b382b] group-hover:text-white"
                      }`}
                    >
                      <Icon size={20} />
                    </span>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-editorial text-lg sm:text-xl font-medium text-[#1b382b]">
                          {pillar.number}. {pillar.title}
                        </h4>
                        <span className="text-[10px] font-mono text-[#c96d53] uppercase font-bold tracking-wider">
                          {pillar.subtitle}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs sm:text-sm text-[#19201c]/75 leading-relaxed font-light">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Signature Hallmarks Tag Cloud */}
            <div className="mt-3 pt-4 border-t border-[#1b382b]/10">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#1b382b]/60">
                Signature Touches:
              </span>
              <div className="mt-2 flex flex-wrap gap-1.5 sm:gap-2">
                {signatureTouches.map(item => (
                  <span
                    key={item}
                    className="rounded-full border border-[#1b382b]/15 bg-white/80 px-3 py-1 text-[11px] font-medium text-[#1b382b] shadow-2xs hover:bg-[#1b382b] hover:text-[#f7f3ec] transition-colors cursor-default"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Visual Feature Card with Image */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl sm:rounded-4xl aspect-[4/5] bg-[#1b382b] shadow-[0_20px_50px_rgba(27,56,43,0.15)] border-4 border-white/80 group">
              <img
                src={pillarsList[activePillarIndex].image}
                alt={pillarsList[activePillarIndex].title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/85 via-[#1b382b]/20 to-transparent" />

              {/* Floating Highlight Card */}
              <div className="absolute top-5 left-5 z-10">
                <span className="rounded-full bg-black/40 px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#f7f3ec] backdrop-blur-md border border-white/20">
                  {pillarsList[activePillarIndex].title}
                </span>
              </div>

              <div className="absolute bottom-5 inset-x-5 text-white z-10 rounded-2xl bg-black/35 p-4 backdrop-blur-md border border-white/20">
                <p className="font-editorial text-lg sm:text-xl font-normal text-[#f2d5bb]">
                  "{pillarsList[activePillarIndex].subtitle}"
                </p>
                <p className="text-xs text-white/80 font-light mt-1">
                  {pillarsList[activePillarIndex].desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
