import { useMemo, useState } from "react";
import {
  LuCookingPot,
  LuHeartHandshake,
  LuLeaf,
  LuPause,
  LuPlay,
  LuSparkles,
  LuVolume2,
  LuVolumeX,
} from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { Restaurant_Name } from "../../utils/constants";
import AboutTimeline from "./AboutTimeline";

const culinaryMediaData = [
  {
    id: "mezze",
    image: "/new/image1.jpg",
    video: "/new/video1.mp4",
    fallbackImage: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    handle: "@mima.amsterdam",
  },
  {
    id: "falafel",
    image: "/new/image4.jpg",
    video: "/new/video2.mp4",
    fallbackImage: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    handle: "@mima.amsterdam",
  },
  {
    id: "ambience",
    image: "/new/image2.jpg",
    video: "/new/video3.mp4",
    fallbackImage: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    handle: "@mima.amsterdam",
  },
  {
    id: "bowls",
    image: "/new/image3.jpg",
    video: "/new/video4.mp4",
    fallbackImage: "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg",
    handle: "@mima.amsterdam",
  },
];

const pillarsMediaData = [
  {
    number: "01",
    icon: LuLeaf,
    image: "/mima-images/instagram/ig_reel_Dbs3qYks0ZX.jpg",
    fallbackImage: "/mima-images/642d2925480f67381d40c6fe_Mima-173_crop_websafe-p-1080.jpg",
  },
  {
    number: "02",
    icon: LuCookingPot,
    image: "/mima-images/instagram/ig_reel_DZYMHF5KDAw.jpg",
    fallbackImage: "/mima-images/642d2648a355e81c6d988176_Mima-256_websafe-p-800.jpg",
  },
  {
    number: "03",
    icon: LuHeartHandshake,
    image: "/mima-images/instagram/ig_reel_DDNKOkYukTD.jpg",
    fallbackImage: "/mima-images/d03e52b3c8af19d8fa8222e23efd9cfa.jpeg",
  },
];

export default function About() {
  const { t } = useTranslation();
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isPlayingReel, setIsPlayingReel] = useState(true);

  const translatedSignatureTouches = t("about.signatureTouches", { returnObjects: true });
  const signatureTouches = Array.isArray(translatedSignatureTouches)
    ? translatedSignatureTouches
    : [];

  const translatedReels = t("about.reels.items", { returnObjects: true });
  const culinaryStories = useMemo(() => {
    return culinaryMediaData.map((media, idx) => {
      const trans = (Array.isArray(translatedReels) && translatedReels[idx]) || {};
      return {
        ...media,
        ...trans,
      };
    });
  }, [translatedReels]);

  const translatedPillars = t("about.philosophy.pillars", { returnObjects: true });
  const pillarsList = useMemo(() => {
    return pillarsMediaData.map((media, idx) => {
      const trans = (Array.isArray(translatedPillars) && translatedPillars[idx]) || {};
      return {
        ...media,
        ...trans,
      };
    });
  }, [translatedPillars]);

  const currentMedia = culinaryStories[activeMediaIndex] || culinaryStories[0];
  const currentPillar = pillarsList[activePillarIndex] || pillarsList[0];

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#f7f3ec] px-3.5 py-10 sm:px-6 sm:py-20 lg:px-10 lg:py-24"
      aria-label="About Mima"
    >
      {/* Background Oversized Faint Watermark & Tile Doodles */}
      <div
        className="pointer-events-none absolute top-1/4 -right-20 select-none font-editorial text-[7rem] sm:text-[14rem] lg:text-[20rem] font-bold uppercase leading-none text-[#1b382b]/[0.03] rotate-6 z-0"
        aria-hidden="true"
      >
        amsterdam
      </div>

      <div className="relative mx-auto w-full max-w-7xl z-10">
        {/* ========================================================================= */}
        {/* PART 1: SECTION HEADER & FOUNDERS' STORY COLLAGE                          */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Left: Narrative & Brand Identity */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            {/* Playful Eyebrow Pill */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-[#1b382b]/20 bg-white px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#1b382b] shadow-2xs rotate-[-1deg]">
                <LuSparkles size={11} className="text-[#c96d53] shrink-0" />
                {t("about.eyebrow", { defaultValue: "Our Story" })} • {Restaurant_Name}
              </span>
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#c96d53]">
                {t("about.amsterdamTag", { defaultValue: "Amsterdam Made 🚲" })}
              </span>
            </div>

            {/* Monumental Headline */}
            <h2 className="mt-3 sm:mt-4 font-editorial text-2xl xs:text-3xl sm:text-5xl lg:text-[3.6rem] font-light leading-[1.08] sm:leading-[1.04] tracking-tight text-[#1b382b]">
              <span>{t("about.headingLine1", { defaultValue: "From Late Night Shifts to" })}</span>
              <span className="block italic text-[#c96d53] font-light mt-0.5">
                {t("about.headingLine2", { defaultValue: "Our Dream Amsterdam Kitchen." })}
              </span>
            </h2>

            {/* Founders' Story Paragraphs */}
            <p className="mt-3 sm:mt-5 text-xs xs:text-sm sm:text-base md:text-lg text-[#19201c]/80 leading-relaxed font-normal">
              {t("about.storyParagraphOne", {
                defaultValue:
                  "Mima started with a simple belief: Mediterranean food should be vibrant, generous, and served with pure joy. We quit our corporate jobs to bake fresh pitas, stone-grind velvety tahini, and create spaces where friends, neighbors, and hungry humans gather.",
              })}
            </p>

            <p className="mt-2 sm:mt-3 text-xs sm:text-base text-[#19201c]/70 leading-relaxed font-light">
              {t("about.storyParagraphTwo", {
                defaultValue:
                  "Every morning across West, De Pijp, and Zuidas, our maestros chop fresh parsley, roast eggplants to smoky perfection, and fry golden falafel that's gloriously crispy outside and bright green inside.",
              })}
            </p>

            {/* Hand-Drawn Tile Doodles / Kitchen Hallmarks */}
            <div className="mt-4 sm:mt-6 pt-3.5 sm:pt-5 border-t border-[#1b382b]/10 flex flex-wrap items-center gap-1.5 sm:gap-3">
              <div className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl bg-white/80 border border-[#1b382b]/15 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-bold text-[#1b382b] rotate-[-1deg] shadow-2xs">
                <span className="text-[#c96d53]">🧂</span>{" "}
                {t("about.hallmarks.salt", { defaultValue: "Pinch of salt" })}
              </div>
              <div className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl bg-white/80 border border-[#1b382b]/15 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-bold text-[#1b382b] rotate-[1.5deg] shadow-2xs">
                <span className="text-[#c96d53]">🫒</span>{" "}
                {t("about.hallmarks.oil", { defaultValue: "Cold-pressed oil" })}
              </div>
              <div className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl bg-white/80 border border-[#1b382b]/15 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-bold text-[#1b382b] rotate-[-2deg] shadow-2xs">
                <span className="text-[#c96d53]">🌱</span>{" "}
                {t("about.hallmarks.herbs", { defaultValue: "Fresh mint & sumac" })}
              </div>
              <div className="inline-flex items-center gap-1 sm:gap-1.5 rounded-lg sm:rounded-xl bg-[#f2d5bb]/80 border border-[#c96d53]/30 px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-extrabold text-[#19201c] rotate-[1deg] shadow-2xs">
                <span className="text-[#c96d53]">💚</span>{" "}
                {t("about.hallmarks.love", { defaultValue: "Made with love" })}
              </div>
            </div>
          </div>

          {/* Right: Founders Collage Photo Frame */}
          <div className="lg:col-span-5 flex items-center justify-center relative pt-2 sm:pt-0">
            <div className="relative w-full max-w-[300px] xs:max-w-[360px] sm:max-w-[420px] aspect-[4/4.5] sm:aspect-[4/4.8] flex items-center justify-center">
              {/* Main Photo: Founders / Maestros at Mima */}
              <div className="relative w-[90%] h-[92%] rounded-3xl sm:rounded-[2.5rem] overflow-hidden bg-[#1b382b] shadow-[0_16px_36px_rgba(27,56,43,0.18)] sm:shadow-[0_20px_45px_rgba(27,56,43,0.18)] border-3 sm:border-4 border-white rotate-[-1.5deg] transition-transform duration-500 hover:rotate-0">
                <img
                  src="/mima-images/instagram/ig_reel_DDNKOkYukTD.jpg"
                  alt={t("about.founders.imageAlt", { defaultValue: "Mima Founders Story" })}
                  onError={e => {
                    e.currentTarget.src =
                      "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg";
                  }}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/85 via-transparent to-transparent" />

                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10">
                  <span className="rounded-full bg-black/40 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[#f7f3ec] backdrop-blur-md border border-white/20">
                    {t("about.founders.tag", { defaultValue: "FOUNDERS & MAESTROS" })}
                  </span>
                </div>

                <div className="absolute bottom-3 inset-x-3 sm:bottom-4 sm:inset-x-4 text-white z-10">
                  <p className="font-editorial text-sm sm:text-lg text-[#f2d5bb] font-normal leading-snug">
                    {t("about.founders.quote", {
                      defaultValue: "“How we opened our own restaurant”",
                    })}
                  </p>
                  <p className="text-[10px] sm:text-[11px] text-white/80 font-light mt-0.5 truncate">
                    {t("about.founders.names", { defaultValue: "Marc, Michiel & the Mima family" })}
                  </p>
                </div>
              </div>

              {/* Overlapping Mini Polaroid: Amsterdam Storefront */}
              <div className="absolute -bottom-2 -left-1 xs:-bottom-3 xs:-left-2 sm:-bottom-4 sm:-left-3 w-28 xs:w-34 sm:w-44 bg-white p-1.5 sm:p-2.5 rounded-xl sm:rounded-2xl shadow-lg sm:shadow-xl border sm:border-2 border-[#1b382b]/10 rotate-[5deg] transition-transform hover:rotate-2 z-20">
                <div className="w-full aspect-[4/3] rounded-lg sm:rounded-xl overflow-hidden bg-[#1b382b]/10">
                  <img
                    src="/mima-images/instagram/ig_post_DX4p7CyDJaJ.jpg"
                    alt={t("about.founders.storefrontAlt", {
                      defaultValue: "Mima Storefront Amsterdam",
                    })}
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="text-[8px] sm:text-[9px] font-bold text-center text-[#19201c] mt-1 sm:mt-1.5 uppercase tracking-wider truncate">
                  {t("about.founders.locations", { defaultValue: "West • De Pijp • Zuidas" })}
                </p>
              </div>

              {/* Floating Stamp */}
              <div className="absolute -top-2 -right-1 sm:-top-3 sm:-right-2 bg-[#f2d5bb] text-[#19201c] px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl sm:rounded-2xl shadow-sm sm:shadow-md border border-[#c96d53]/30 rotate-[6deg] z-20">
                <span className="text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#1b382b]">
                  {t("about.founders.stamp", { defaultValue: "✦ 100% AMSTERDAM" })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PART 2: 4-CARD INSTAGRAM REELS MOSAIC (Visual Journey)                    */}
        {/* ========================================================================= */}
        <div className="mt-10 sm:mt-22">
          <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-3 mb-3 sm:mb-4 px-1">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-[#c96d53]" />
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#c96d53]">
                  {t("about.reels.tag", { defaultValue: "Instagram Feed Highlights" })}
                </span>
              </div>
              <h3 className="mt-1 font-editorial text-xl xs:text-2xl sm:text-4xl font-light text-[#1b382b]">
                {t("about.reels.heading", { defaultValue: "Behind The Counter & On The Streets" })}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] sm:text-xs font-mono font-bold text-[#1b382b]/60">
                {t("about.reels.counter", {
                  current: activeMediaIndex + 1,
                  total: culinaryStories.length,
                  defaultValue: `Reel 0${activeMediaIndex + 1} / 04`,
                })}
              </span>
            </div>
          </div>

          {/* 4 Story Reel Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
            {culinaryStories.map((item, idx) => {
              const isSelected = activeMediaIndex === idx;

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveMediaIndex(idx)}
                  className={`group relative cursor-pointer overflow-hidden rounded-xl sm:rounded-3xl aspect-[3/4] sm:aspect-[3/4.4] bg-[#1b382b] shadow-xs sm:shadow-md transition-all duration-500 hover:-translate-y-1 hover:shadow-xl ${
                    isSelected
                      ? "ring-2 sm:ring-4 ring-[#c96d53] shadow-md sm:shadow-xl scale-[1.01] sm:scale-[1.02] rotate-[-0.5deg]"
                      : "opacity-90 hover:opacity-100"
                  }`}
                >
                  {/* Video or Image Canvas */}
                  {item.video && isPlayingReel ? (
                    <video
                      src={item.video}
                      poster={item.image}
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
                      onError={e => {
                        e.currentTarget.src = item.fallbackImage;
                      }}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/95 via-[#1b382b]/25 to-black/20" />

                  {/* Top Bar with Badge and Sound Toggle */}
                  <div className="absolute top-2 inset-x-2 sm:top-3 sm:inset-x-3 flex items-center justify-between z-10">
                    <span className="rounded-full bg-black/45 px-2 py-0.5 sm:px-2.5 sm:py-0.5 text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-[#f7f3ec] backdrop-blur-md border border-white/25 truncate max-w-[100px] sm:max-w-none">
                      {item.badge}
                    </span>

                    {item.video && isSelected && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            setIsPlayingReel(prev => !prev);
                          }}
                          title={
                            isPlayingReel
                              ? t("about.reels.pauseReel", { defaultValue: "Pause reel" })
                              : t("about.reels.playReel", { defaultValue: "Play reel" })
                          }
                          aria-label={t("about.reels.playReel", {
                            defaultValue: "Toggle reel playback",
                          })}
                          className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white border border-white/20 hover:bg-black/80 transition"
                        >
                          {isPlayingReel ? (
                            <LuPause size={9} />
                          ) : (
                            <LuPlay size={9} className="ml-0.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            setIsVideoMuted(prev => !prev);
                          }}
                          title={
                            isVideoMuted
                              ? t("about.reels.unmuteReel", { defaultValue: "Unmute reel" })
                              : t("about.reels.muteReel", { defaultValue: "Mute reel" })
                          }
                          aria-label={t("about.reels.muteReel", {
                            defaultValue: "Toggle reel audio",
                          })}
                          className="h-5 w-5 sm:h-6 sm:w-6 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white border border-white/20 hover:bg-black/80 transition"
                        >
                          {isVideoMuted ? <LuVolumeX size={10} /> : <LuVolume2 size={10} />}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Bottom Captions & Handle */}
                  <div className="absolute bottom-2 inset-x-2 sm:bottom-3 sm:inset-x-3 text-white z-10">
                    <p className="font-editorial text-xs sm:text-base font-normal text-[#f2d5bb] leading-tight line-clamp-1">
                      {item.title}
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-white/80 font-light mt-0.5 line-clamp-1">
                      {item.caption}
                    </p>
                    <p className="text-[7px] sm:text-[8px] font-mono text-[#c96d53] font-bold uppercase mt-0.5 sm:mt-1">
                      {item.handle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Reel Interactive Detail Banner */}
          <div className="mt-3 sm:mt-4 rounded-xl sm:rounded-3xl border border-[#1b382b]/15 bg-white/90 p-3 sm:p-5 backdrop-blur-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4 shadow-2xs sm:shadow-sm">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <span className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#1b382b] text-[#f2d5bb] text-[11px] sm:text-xs font-bold shadow-2xs">
                0{activeMediaIndex + 1}
              </span>
              <div>
                <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#1b382b]">
                  {currentMedia.title} —{" "}
                  <span className="text-[#c96d53]">{currentMedia.subtitle}</span>
                </p>
                <p className="text-[11px] sm:text-sm text-[#19201c]/75 font-light mt-0.5">
                  {currentMedia.details}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#1b382b]/5 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-bold text-[#c96d53]">
                <LuSparkles size={11} />
                {t("about.reels.dailyBadge", { defaultValue: "Fresh Daily in Amsterdam" })}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* PART 3: THE MEME TIMELINE (Fire → Fiets → Mima Falafel)                   */}
        {/* ========================================================================= */}
        <AboutTimeline />

        {/* ========================================================================= */}
        {/* PART 4: THE 3 CORE PILLARS & SIGNATURE TOUCHES                            */}
        {/* ========================================================================= */}
        <div className="mt-10 sm:mt-18 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
          {/* Left: Philosophy Cards */}
          <div className="lg:col-span-7 flex flex-col gap-2.5 sm:gap-3.5">
            <div className="mb-1 sm:mb-2">
              <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#c96d53]">
                {t("about.philosophy.tag", { defaultValue: "Our Philosophy" })}
              </span>
              <h3 className="mt-1 font-editorial text-xl xs:text-2xl sm:text-4xl font-light text-[#1b382b]">
                {t("about.philosophy.heading", {
                  defaultValue: "Crafted With Purpose, Shared With Love",
                })}
              </h3>
            </div>

            {pillarsList.map((pillar, idx) => {
              const Icon = pillar.icon;
              const isPillarActive = activePillarIndex === idx;

              return (
                <div
                  key={pillar.number}
                  onClick={() => setActivePillarIndex(idx)}
                  className={`group cursor-pointer rounded-xl sm:rounded-3xl border p-3.5 sm:p-6 backdrop-blur-xs transition-all duration-400 ${
                    isPillarActive
                      ? "border-[#1b382b]/30 bg-white shadow-sm sm:shadow-md -translate-y-0.5"
                      : "border-[#1b382b]/10 bg-white/60 hover:bg-white/90 hover:shadow-2xs"
                  }`}
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    <span
                      className={`mt-0.5 flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl transition-colors duration-300 ${
                        isPillarActive
                          ? "bg-[#1b382b] text-[#f2d5bb] shadow-2xs"
                          : "bg-[#1b382b]/8 text-[#1b382b] group-hover:bg-[#1b382b] group-hover:text-white"
                      }`}
                    >
                      <Icon size={16} className="sm:w-[20px] sm:h-[20px]" />
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-editorial text-base sm:text-xl font-medium text-[#1b382b] truncate">
                          {pillar.number}. {pillar.title}
                        </h4>
                        <span className="text-[9px] sm:text-[10px] font-mono text-[#c96d53] uppercase font-bold tracking-wider shrink-0">
                          {pillar.subtitle}
                        </span>
                      </div>

                      <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-[#19201c]/75 leading-relaxed font-light">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Signature Hallmarks Tag Cloud */}
            <div className="mt-2.5 pt-3 sm:mt-3 sm:pt-4 border-t border-[#1b382b]/10">
              <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[#1b382b]/60">
                {t("about.philosophy.signatureTitle", { defaultValue: "Signature Touches:" })}
              </span>
              <div className="mt-1.5 sm:mt-2 flex flex-wrap gap-1.5 sm:gap-2">
                {signatureTouches.map(item => (
                  <span
                    key={item}
                    className="rounded-full border border-[#1b382b]/15 bg-white/80 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-medium text-[#1b382b] shadow-2xs hover:bg-[#1b382b] hover:text-[#f7f3ec] transition-colors cursor-default"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Visual Feature Card with Image */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl sm:rounded-4xl aspect-[16/10] sm:aspect-[4/5] bg-[#1b382b] shadow-[0_14px_36px_rgba(27,56,43,0.15)] sm:shadow-[0_20px_50px_rgba(27,56,43,0.15)] border-3 sm:border-4 border-white/80 group">
              <img
                src={currentPillar.image}
                alt={currentPillar.title}
                onError={e => {
                  e.currentTarget.src = currentPillar.fallbackImage;
                }}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/85 via-[#1b382b]/20 to-transparent" />

              {/* Floating Highlight Card */}
              <div className="absolute top-3 left-3 sm:top-5 sm:left-5 z-10">
                <span className="rounded-full bg-black/40 px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#f7f3ec] backdrop-blur-md border border-white/20">
                  {currentPillar.highlightTag}
                </span>
              </div>

              <div className="absolute bottom-3 inset-x-3 sm:bottom-5 sm:inset-x-5 text-white z-10 rounded-xl sm:rounded-2xl bg-black/40 p-3 sm:p-4 backdrop-blur-md border border-white/20">
                <p className="font-editorial text-sm sm:text-xl font-normal text-[#f2d5bb] truncate">
                  "{currentPillar.subtitle}"
                </p>
                <p className="text-[11px] sm:text-xs text-white/80 font-light mt-0.5 sm:mt-1 line-clamp-2">
                  {currentPillar.desc}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
