import { useEffect, useMemo, useRef, useState } from "react";
import {
  LuArrowRight,
  LuCheck,
  LuChevronLeft,
  LuChevronRight,
  LuHeart,
  LuMapPin,
  LuPause,
  LuPlay,
  LuSparkles,
  LuStar,
  LuUtensils,
} from "react-icons/lu";
import { useTranslation } from "react-i18next";

const AUTO_PLAY_DELAY = 6500;

const locationsMediaData = [
  {
    id: "west",
    postal: "1054 MN Amsterdam",
    phone: "+31 20 237 3630",
    imageSrc: "/new/image1.jpg",
    videoSrc: "/new/video1.mp4",
    fallbackSrc: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    secondaryImageSrc: "/new/image4.jpg",
    secondaryFallbackSrc: "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg",
  },
  {
    id: "depijp",
    postal: "1075 GM Amsterdam",
    phone: "+31 20 223 6980",
    imageSrc: "/mima-images/instagram/ig_reel_Dbs3qYks0ZX.jpg",
    videoSrc: "/new/video2.mp4",
    fallbackSrc: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    secondaryImageSrc: "/mima-images/instagram/ig_reel_DZYMHF5KDAw.jpg",
    secondaryFallbackSrc: "/mima-images/642d2925480f67381d40c6fe_Mima-173_crop_websafe-p-1080.jpg",
  },
  {
    id: "zuidas",
    postal: "1082 MJ Amsterdam",
    phone: "+31 20 261 4879",
    imageSrc: "/new/image2.jpg",
    videoSrc: "/new/video3.mp4",
    fallbackSrc: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    secondaryImageSrc: "/mima-images/instagram/ig_reel_DDNKOkYukTD.jpg",
    secondaryFallbackSrc: "/mima-images/642d2648a355e81c6d988176_Mima-256_websafe-p-800.jpg",
  },
];

export default function Hero({ navigateToSection }) {
  const { t } = useTranslation();
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const autoplayTimerRef = useRef(null);

  const translatedSlides = t("hero.slides", { returnObjects: true });
  const translatedTicker = t("hero.ticker", { returnObjects: true });
  const tickerItems = Array.isArray(translatedTicker) ? translatedTicker : [];

  const slides = useMemo(() => {
    return locationsMediaData.map((media, index) => {
      const slideTrans = (Array.isArray(translatedSlides) && translatedSlides[index]) || {};
      return {
        ...media,
        ...slideTrans,
      };
    });
  }, [translatedSlides]);

  useEffect(() => {
    if (isPaused) return undefined;

    autoplayTimerRef.current = setInterval(() => {
      setActiveSlideIndex(prev => (prev + 1) % slides.length);
    }, AUTO_PLAY_DELAY);

    return () => {
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    };
  }, [isPaused, slides.length]);

  const handleNext = () => {
    setActiveSlideIndex(prev => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setActiveSlideIndex(prev => (prev - 1 + slides.length) % slides.length);
  };

  const handleLocationSelect = index => {
    setActiveSlideIndex(index);
  };

  const handleSectionNavigate = section => event => {
    if (!navigateToSection) return;
    event.preventDefault();
    navigateToSection(section);
  };

  const currentSlide = slides[activeSlideIndex];

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden bg-[#f7f3ec] pt-3 pb-0 sm:pt-7 sm:pb-0 md:pt-9"
      aria-label="Mima Hero Section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background Oversized Faint Editorial Wordmark Watermark */}
      <div
        className="pointer-events-none absolute -top-8 -left-10 select-none font-editorial text-[8rem] sm:text-[18rem] lg:text-[28rem] font-bold uppercase leading-none tracking-tight text-[#1b382b]/[0.035] -rotate-3 z-0"
        aria-hidden="true"
      >
        mima
      </div>

      {/* Decorative Subtle Grid / Tile Doodles Watermark on Right */}
      <div
        className="pointer-events-none absolute top-12 right-6 lg:right-16 w-80 h-80 rounded-full border border-dashed border-[#1b382b]/10 select-none hidden md:block z-0"
        aria-hidden="true"
      >
        <div className="absolute inset-8 rounded-full border border-[#c96d53]/10" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-3.5 sm:px-6 lg:px-10 z-10">
        {/* Top Playful Editorial Tag Line / Meta Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 pb-2.5 sm:pb-4 border-b border-[#1b382b]/10">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
            {/* Stamp Pill Badge */}
            <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-[#1b382b]/20 bg-white/95 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#1b382b] shadow-2xs">
              <LuSparkles size={11} className="text-[#c96d53] shrink-0" />
              {t("hero.badges.est", { defaultValue: "Amsterdam • Est. 2021" })}
            </span>

            {/* Quirky Instagram Sub-Badge */}
            <span className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#f2d5bb]/70 border border-[#c96d53]/25 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[9px] sm:text-[11px] font-bold tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#19201c]">
              <span className="text-[#c96d53]">🚲</span>{" "}
              {t("hero.badges.hungryHumans", { defaultValue: "Made for Hungry Humans" })}
            </span>

            {/* Live Open Pill */}
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#1b382b]/5 border border-[#1b382b]/15 px-3 py-1 text-[10px] sm:text-[11px] font-semibold text-[#1b382b]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              {currentSlide.openStatus}
            </span>
          </div>

          {/* Social Proof Pill (Right Header) */}
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#1b382b]/15 bg-white/80 px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[10px] sm:text-xs font-medium text-[#19201c]/80 backdrop-blur-xs">
            <div className="flex items-center text-[#cd792d]">
              <LuStar size={11} className="fill-[#cd792d] sm:w-[13px] sm:h-[13px]" />
              <span className="ml-1 font-bold text-[#1b382b]">
                {t("hero.socialProof.rating", { defaultValue: "4.9" })}
              </span>
            </div>
            <span className="text-[#1b382b]/30">•</span>
            <span className="font-semibold text-[#1b382b]">
              {t("hero.socialProof.reviewsCount", { defaultValue: "1,200+" })}
            </span>
            <span className="hidden sm:inline">
              {t("hero.socialProof.reviewsLabel", { defaultValue: "Guest Reviews" })}
            </span>
          </div>
        </div>

        {/* Main Asymmetric Grid: Expressive Typography Left + Layered Instagram Collage Right */}
        <div className="grid grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-8 xl:gap-12 pt-3 sm:pt-6">
          {/* LEFT COLUMN: Monumental Expressive Typography & Editorial Controls */}
          <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center">
            {/* Dynamic Instagram Story Quote / Eyebrow */}
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-2.5">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#c96d53] shrink-0" />
              <span
                key={`mood-${activeSlideIndex}`}
                className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#c96d53] transition-all duration-500"
              >
                {currentSlide.moodTag}
              </span>
              <span className="text-[#1b382b]/30 hidden sm:inline">•</span>
              <span
                key={`quote-${activeSlideIndex}`}
                className="text-[11px] italic font-medium text-[#19201c]/60 hidden sm:inline truncate max-w-xs"
              >
                {currentSlide.storyQuote}
              </span>
            </div>

            {/* Monumental Editorial Headline - 1 line titleLine1, 2 lines titleLine2, 1 line titleLine3 */}
            <div className="overflow-hidden min-h-[135px] xs:min-h-[155px] sm:min-h-[210px] md:min-h-[240px] lg:min-h-[270px] flex flex-col justify-center">
              <h1
                key={`hero-title-${activeSlideIndex}`}
                className="font-editorial text-[1.85rem] xs:text-[2.25rem] sm:text-[2.8rem] md:text-[3.3rem] lg:text-[3.7rem] xl:text-[4.1rem] font-light tracking-tight leading-[0.98] sm:leading-[0.95] text-[#1b382b] transition-all duration-700 ease-out"
              >
                {/* Title Line 1: Single line */}
                <span className="block font-medium sm:whitespace-nowrap">
                  {currentSlide.titleLine1}
                </span>

                {/* Title Line 2: Exactly TWO lines */}
                <span className="block italic text-[#c96d53] font-light mt-0.5 sm:mt-1 sm:whitespace-nowrap">
                  {currentSlide.titleLine2A || currentSlide.titleLine2}
                </span>
                {currentSlide.titleLine2B && (
                  <span className="block italic text-[#c96d53] font-light mt-0.5 sm:mt-1 sm:whitespace-nowrap">
                    {currentSlide.titleLine2B}
                  </span>
                )}

                {/* Title Line 3: Single line */}
                {currentSlide.titleLine3 && (
                  <span className="block font-normal text-xs xs:text-sm sm:text-lg md:text-xl lg:text-[1.6rem] text-[#19201c]/90 mt-1 sm:mt-1.5 tracking-normal font-sans-clean sm:whitespace-nowrap">
                    {currentSlide.titleLine3}
                  </span>
                )}
              </h1>
            </div>

            {/* Narrative Paragraph - Stable height container */}
            <p
              key={`hero-desc-${activeSlideIndex}`}
              className="mt-2.5 sm:mt-4 max-w-xl text-xs sm:text-base md:text-lg leading-relaxed text-[#19201c]/80 font-normal transition-opacity duration-700 min-h-[44px] sm:min-h-[64px] flex items-center"
            >
              {currentSlide.description}
            </p>

            {/* Redesigned Location Selector - Tactile Numbered Sticker Pills */}
            <div className="mt-4 sm:mt-7">
              <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                <p className="text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#1b382b]/60 flex items-center gap-1.5">
                  <LuMapPin size={11} className="text-[#c96d53] sm:w-[12px] sm:h-[12px]" />
                  {t("hero.locationSelector.title", { defaultValue: "Pick Your Amsterdam Spot:" })}
                </p>
                <span className="text-[9px] sm:text-[10px] uppercase font-mono font-bold text-[#1b382b]/50">
                  {t("hero.locationSelector.counter", {
                    current: activeSlideIndex + 1,
                    total: slides.length,
                    defaultValue: `Spot 0${activeSlideIndex + 1} of 0${slides.length}`,
                  })}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                {slides.map((loc, idx) => {
                  const isActive = activeSlideIndex === idx;
                  return (
                    <button
                      key={`loc-pill-${loc.id}`}
                      type="button"
                      onClick={() => handleLocationSelect(idx)}
                      className={`group cursor-pointer relative flex items-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl px-2.5 py-1.5 sm:px-4 sm:py-2.5 text-[11px] sm:text-xs font-semibold tracking-[0.06em] sm:tracking-[0.1em] uppercase transition-all duration-300 ${
                        isActive
                          ? "bg-[#1b382b] text-[#f7f3ec] shadow-sm sm:shadow-md -translate-y-0.5 rotate-[-1deg] border border-[#1b382b]"
                          : "border border-[#1b382b]/15 bg-white/85 text-[#1b382b] hover:bg-white hover:border-[#1b382b]/40 hover:-translate-y-0.5"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full text-[9px] sm:text-[10px] font-bold transition-colors ${
                          isActive
                            ? "bg-[#c96d53] text-[#f7f3ec]"
                            : "bg-[#1b382b]/10 text-[#1b382b] group-hover:bg-[#1b382b]/20"
                        }`}
                      >
                        0{idx + 1}
                      </span>
                      <span className="font-bold">{loc.shortName}</span>
                      <span
                        className={`text-[9px] sm:text-[10px] hidden sm:inline ${
                          isActive ? "text-[#f2d5bb]" : "text-[#19201c]/50"
                        }`}
                      >
                        • {loc.neighborhood.split(" ")[0]}
                      </span>
                      {isActive && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#f2d5bb] animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons & Tactile Stickers */}
            <div className="mt-4 sm:mt-8 flex flex-wrap items-center gap-2.5 sm:gap-4">
              {/* Primary Sticker CTA */}
              <a
                href="/#menu"
                onClick={handleSectionNavigate("menu")}
                className="group relative inline-flex items-center justify-center gap-2 sm:gap-2.5 rounded-full bg-[#1b382b] px-5 py-3 sm:px-8 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#f7f3ec] shadow-[0_8px_20px_rgba(27,56,43,0.2)] sm:shadow-[0_10px_25px_rgba(27,56,43,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#234736] hover:shadow-[0_14px_30px_rgba(27,56,43,0.3)] active:translate-y-0"
              >
                <LuUtensils size={13} className="text-[#f2d5bb] sm:w-[15px] sm:h-[15px]" />
                <span>{t("hero.primaryCta", { defaultValue: "Get Your Mima" })}</span>
                <LuArrowRight
                  size={13}
                  className="transition-transform duration-300 group-hover:translate-x-1.5 text-[#f2d5bb] sm:w-[15px] sm:h-[15px]"
                />
              </a>

              {/* Secondary Story CTA */}
              <a
                href="/#about"
                onClick={handleSectionNavigate("about")}
                className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full border border-[#1b382b]/25 bg-white/70 px-4.5 py-3 sm:px-7 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#1b382b] backdrop-blur-xs transition-all duration-300 hover:border-[#1b382b]/60 hover:bg-white hover:-translate-y-0.5"
              >
                <LuSparkles size={12} className="text-[#c96d53] sm:w-[14px] sm:h-[14px]" />
                <span>{t("hero.secondaryCta", { defaultValue: "Our Story" })}</span>
              </a>
            </div>

            {/* Social Proof Hallmarks / Micro-Annotations */}
            <div className="mt-4 sm:mt-7 pt-3 sm:pt-5 border-t border-[#1b382b]/10 flex flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-xs text-[#19201c]/75">
              <div className="inline-flex items-center gap-1.5 font-bold text-[#1b382b]">
                <LuHeart
                  size={11}
                  className="text-[#c96d53] fill-[#c96d53] sm:w-[13px] sm:h-[13px]"
                />
                <span>{t("hero.hallmarks.tahini", { defaultValue: "Stone-ground tahini" })}</span>
              </div>
              <span className="text-[#1b382b]/20">•</span>
              <span className="font-semibold text-[#1b382b]">
                {t("hero.hallmarks.pita", { defaultValue: "Daily-baked pita" })}
              </span>
              <span className="text-[#1b382b]/20">•</span>
              <span className="font-medium">
                {t("hero.hallmarks.plantForward", { defaultValue: "100% Plant & Herb Forward" })}
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: The Instagram Editorial Collage (People + Food + Movement) */}
          <div className="lg:col-span-6 xl:col-span-6 flex items-center justify-center relative pt-2 pb-2 sm:py-6">
            {/* Collage Canvas Container with Controlled Asymmetry */}
            <div className="relative w-full max-w-[340px] xs:max-w-[400px] sm:max-w-[540px] aspect-[4/4.4] sm:aspect-[4/4.5] flex items-center justify-center">
              {/* 1. Main Organic Photo / Video Card (Human Energy & Vibrant Food) */}
              <div className="relative w-[90%] sm:w-[86%] h-[92%] rounded-3xl sm:rounded-[3rem] overflow-hidden bg-[#1b382b] shadow-[0_16px_40px_rgba(27,56,43,0.18)] sm:shadow-[0_20px_50px_rgba(27,56,43,0.18)] border-3 sm:border-[6px] border-white transition-transform duration-700 hover:scale-[1.01] rotate-[-1deg]">
                {/* Visual Media Slides with smooth crossfade & gentle scale */}
                {slides.map((slide, index) => {
                  const isActive = activeSlideIndex === index;
                  return (
                    <div
                      key={`collage-primary-${index}`}
                      className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                        isActive
                          ? "opacity-100 scale-100"
                          : "opacity-0 scale-105 pointer-events-none"
                      }`}
                    >
                      {/* Ambient Video Reel or High-Res Photo */}
                      {slide.videoSrc && isVideoPlaying ? (
                        <video
                          src={slide.videoSrc}
                          poster={slide.imageSrc}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="h-full w-full object-cover object-center"
                        />
                      ) : (
                        <img
                          src={slide.imageSrc}
                          alt={slide.name}
                          onError={e => {
                            if (e.currentTarget.src !== slide.fallbackSrc) {
                              e.currentTarget.src = slide.fallbackSrc;
                            }
                          }}
                          className="h-full w-full object-cover object-center"
                        />
                      )}

                      {/* Subtle warm photo gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/85 via-black/10 to-transparent" />
                    </div>
                  );
                })}

                {/* Top Badge on Photo: Daily Highlight Sticker + Video Toggle */}
                <div className="absolute top-3 sm:top-6 inset-x-0 flex items-center justify-between z-10 px-3 sm:px-6">
                  <span
                    key={`photo-badge-${activeSlideIndex}`}
                    className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-[#1b382b]/85 px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#f7f3ec] backdrop-blur-md border border-white/30 shadow-md animate-pulse-subtle"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#c96d53]" />
                    {currentSlide.badge}
                  </span>

                  {/* Video Play/Pause Toggle Pill */}
                  {currentSlide.videoSrc && (
                    <button
                      type="button"
                      onClick={() => setIsVideoPlaying(prev => !prev)}
                      title={
                        isVideoPlaying
                          ? t("hero.controls.pauseVideo", { defaultValue: "Pause video" })
                          : t("hero.controls.playVideo", { defaultValue: "Play video" })
                      }
                      aria-label={t("hero.controls.toggleVideoAria", {
                        defaultValue: "Toggle ambient video",
                      })}
                      className="cursor-pointer flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-black/40 text-white/90 backdrop-blur-md border border-white/20 hover:bg-black/60 transition-colors"
                    >
                      {isVideoPlaying ? (
                        <LuPause size={10} className="sm:w-[12px] sm:h-[12px]" />
                      ) : (
                        <LuPlay size={10} className="ml-0.5 sm:w-[12px] sm:h-[12px]" />
                      )}
                    </button>
                  )}
                </div>

                {/* Bottom Overlay Info Strip on Primary Photo */}
                <div className="absolute bottom-2.5 sm:bottom-6 inset-x-2.5 sm:inset-x-6 z-10 rounded-xl sm:rounded-2xl bg-white/95 p-2.5 sm:p-4 backdrop-blur-md shadow-lg border border-white/90">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        <span className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#c96d53] truncate">
                          {currentSlide.name}
                        </span>
                        <span className="text-[8px] sm:text-[9px] font-mono text-[#19201c]/40 uppercase shrink-0">
                          • {currentSlide.shortName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#1b382b] mt-0.5">
                        <LuMapPin
                          size={11}
                          className="text-[#c96d53] shrink-0 sm:w-[12px] sm:h-[12px]"
                        />
                        <span className="truncate">{currentSlide.street}</span>
                      </div>
                    </div>

                    {/* Compact Slide Switcher Arrows */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label={t("hero.controls.prevSlide", {
                          defaultValue: "Previous slide",
                        })}
                        className="cursor-pointer h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-[#1b382b]/10 flex items-center justify-center text-[#1b382b] transition-all hover:bg-[#1b382b] hover:text-[#f7f3ec] active:scale-95"
                      >
                        <LuChevronLeft size={13} className="sm:w-[16px] sm:h-[16px]" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label={t("hero.controls.nextSlide", { defaultValue: "Next slide" })}
                        className="cursor-pointer h-6 w-6 sm:h-8 sm:w-8 rounded-full bg-[#1b382b]/10 flex items-center justify-center text-[#1b382b] transition-all hover:bg-[#1b382b] hover:text-[#f7f3ec] active:scale-95"
                      >
                        <LuChevronRight size={13} className="sm:w-[16px] sm:h-[16px]" />
                      </button>
                    </div>
                  </div>

                  {/* Micro Progress Bar */}
                  <div className="mt-1.5 sm:mt-2.5 flex items-center gap-1 sm:gap-1.5">
                    {slides.map((_, idx) => (
                      <button
                        key={`bar-indicator-${idx}`}
                        type="button"
                        onClick={() => setActiveSlideIndex(idx)}
                        aria-label={t("hero.controls.goToSlide", {
                          index: idx + 1,
                          defaultValue: `Go to slide ${idx + 1}`,
                        })}
                        className="cursor-pointer flex-1 py-0.5 sm:py-1"
                      >
                        <span
                          className={`block h-0.5 sm:h-1 rounded-full transition-all duration-500 ${
                            activeSlideIndex === idx
                              ? "bg-[#1b382b]"
                              : "bg-[#1b382b]/20 hover:bg-[#1b382b]/40"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 2. Secondary Overlapping Polaroid / Sticker Card (Instagram Editorial Detail) */}
              <div className="absolute -bottom-2 -right-1 xs:-bottom-3 xs:-right-2 sm:-bottom-4 sm:-right-4 w-28 xs:w-34 sm:w-48 bg-white p-1.5 xs:p-2 sm:p-3 rounded-xl sm:rounded-2xl shadow-[0_12px_28px_rgba(27,56,43,0.18)] sm:shadow-[0_16px_35px_rgba(27,56,43,0.2)] border sm:border-2 border-[#1b382b]/10 rotate-[3deg] sm:rotate-[4.5deg] transition-all duration-500 hover:rotate-1 hover:scale-105 z-20">
                {/* Visual Tape Effect */}
                <div className="absolute -top-2 sm:-top-2.5 left-1/2 -translate-x-1/2 w-8 sm:w-12 h-2.5 sm:h-4 bg-[#f2d5bb]/85 border border-black/5 rotate-[-2deg] rounded-xs shadow-2xs pointer-events-none" />

                {/* Polaroid Image */}
                <div className="w-full aspect-[4/3] rounded-lg sm:rounded-xl overflow-hidden bg-[#1b382b]/10 relative">
                  {slides.map((slide, index) => (
                    <img
                      key={`polaroid-img-${index}`}
                      src={slide.secondaryImageSrc}
                      alt={slide.secondaryCaption}
                      onError={e => {
                        if (e.currentTarget.src !== slide.secondaryFallbackSrc) {
                          e.currentTarget.src = slide.secondaryFallbackSrc;
                        }
                      }}
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                        activeSlideIndex === index ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    />
                  ))}

                  {/* Micro Category Tag */}
                  <div className="absolute bottom-1 left-1 sm:bottom-1.5 sm:left-1.5 bg-black/60 backdrop-blur-xs text-[#f7f3ec] text-[7px] sm:text-[8px] font-bold uppercase px-1 sm:px-1.5 py-0.5 rounded-xs sm:rounded-sm">
                    {currentSlide.secondaryTag}
                  </div>
                </div>

                {/* Polaroid Caption */}
                <div className="mt-1 sm:mt-2 text-center">
                  <p
                    key={`polaroid-caption-${activeSlideIndex}`}
                    className="text-[8px] sm:text-[10px] font-bold text-[#19201c] tracking-tight leading-tight line-clamp-1"
                  >
                    {currentSlide.secondaryCaption}
                  </p>
                  <p className="text-[7px] sm:text-[8px] font-mono text-[#c96d53] uppercase font-bold mt-0.5">
                    @mima.amsterdam
                  </p>
                </div>
              </div>

              {/* 3. Floating Sticker Badge (Top Left Corner of Collage) */}
              <div className="absolute -top-2 -left-1 sm:-top-4 sm:-left-3 bg-[#f2d5bb] text-[#19201c] px-2.5 py-1 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl shadow-md sm:shadow-lg border border-[#c96d53]/30 rotate-[-6deg] sm:rotate-[-7deg] transition-transform duration-300 hover:rotate-0 hover:scale-105 z-20">
                <div className="flex items-center gap-1 sm:gap-1.5 text-[9px] sm:text-[11px] font-extrabold uppercase tracking-[0.1em] sm:tracking-[0.14em]">
                  <span className="text-[#c96d53]">✦</span>
                  <span>{currentSlide.stickerNote}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Horizontal Social Food Ticker / Marquee Strip */}
      <div className="mt-6 sm:mt-12 w-full border-y border-[#1b382b]/15 bg-[#1b382b] py-2 sm:py-3 text-[#f7f3ec] overflow-hidden select-none">
        <div className="animate-marquee flex items-center whitespace-nowrap">
          {[...tickerItems, ...tickerItems, ...tickerItems].map((item, idx) => (
            <div key={`ticker-item-${idx}`} className="flex items-center">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.24em] text-[#f7f3ec] px-3 sm:px-4">
                {item}
              </span>
              <span className="text-[#f2d5bb] text-[9px] sm:text-[10px] opacity-75">✦</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
