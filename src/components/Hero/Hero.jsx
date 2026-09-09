import { useEffect, useMemo, useRef, useState } from "react";
import {
  LuArrowRight,
  LuChevronLeft,
  LuChevronRight,
  LuMapPin,
  LuSparkles,
  LuStar,
  LuUtensils,
} from "react-icons/lu";
import { useTranslation } from "react-i18next";

const AUTO_PLAY_DELAY = 6500;

const locationsData = [
  {
    id: "west",
    name: "Mima West",
    street: "Jan Pieter Heijestraat 180",
    postal: "1054 MN Amsterdam",
    phone: "+31 20 237 3630",
    imageSrc: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    fallbackSrc: "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg",
    highlight: "Daily Fresh Mezze & Bowls",
  },
  {
    id: "depijp",
    name: "Mima De Pijp",
    street: "Ceintuurbaan 326",
    postal: "1075 GM Amsterdam",
    phone: "+31 20 223 6980",
    imageSrc: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    fallbackSrc: "/mima-images/642d2925480f67381d40c6fe_Mima-173_crop_websafe-p-1080.jpg",
    highlight: "Warm Atmosphere & Shared Feasts",
  },
  {
    id: "zuidas",
    name: "Mima Zuidas",
    street: "Arnold Schönberglaan 7",
    postal: "1082 MJ Amsterdam",
    phone: "+31 20 261 4879",
    imageSrc: "/mima-images/642d228011e38eaf826968a2_Mima-308_websafe_crop-p-1080.jpg",
    fallbackSrc: "/mima-images/642d2648a355e81c6d988176_Mima-256_websafe-p-800.jpg",
    highlight: "Crispy Herb Falafel & Salads",
  },
];

const fallbackSlides = [
  {
    eyebrow: "Fresh Mediterranean • Amsterdam",
    titleLine1: "Fresh Mediterranean Soul,",
    titleLine2: "Plated Daily",
    titleLine3: "In Amsterdam.",
    description:
      "Handcrafted mezze, cold-pressed olive oils, and warm hospitality across 3 vibrant locations in Amsterdam.",
  },
  {
    eyebrow: "Handcrafted Recipes",
    titleLine1: "Uncompromising Flavor,",
    titleLine2: "Wholesome Living",
    titleLine3: "In Every Bite.",
    description:
      "Velvety stone-ground tahini, crispy golden falafel, and nourishing plates crafted daily with natural ingredients.",
  },
  {
    eyebrow: "3 Amsterdam Locations",
    titleLine1: "West, De Pijp & Zuidas,",
    titleLine2: "Tables Made",
    titleLine3: "For Connection.",
    description:
      "Vibrant spots designed for leisurely lunches, atmospheric evening dinners, takeaway, and shared moments.",
  },
];

export default function Hero({ navigateToSection }) {
  const { t } = useTranslation();
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const autoplayTimerRef = useRef(null);

  const slides = useMemo(() => {
    return locationsData.map((loc, index) => {
      const fallback = fallbackSlides[index] || fallbackSlides[0];
      return {
        ...fallback,
        ...loc,
      };
    });
  }, []);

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
      className="relative w-full overflow-hidden bg-[#f7f3ec] pt-6 pb-12 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20"
      aria-label="Mima Hero Section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-12">
        {/* Main Grid: Editorial Typography Left + Architectural Visual Arch Right */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Left Column: Monumental Typography & Narrative */}
          <div className="lg:col-span-7 xl:col-span-7">
            {/* Minimal Eyebrow Tag */}
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1b382b]/15 bg-[#1b382b]/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1b382b]">
                <LuSparkles size={12} className="text-[#c96d53]" />
                Amsterdam • Est. 2021
              </span>
              <span className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#1b382b]/50 hidden sm:inline">
                Fresh Mediterranean
              </span>
            </div>

            {/* Monumental Editorial Headline */}
            <div className="mt-6 sm:mt-8 overflow-hidden">
              <h1
                key={`hero-title-${activeSlideIndex}`}
                className="font-editorial text-4xl sm:text-6xl md:text-[4.2rem] lg:text-[4.6rem] xl:text-[5.2rem] font-light leading-[0.98] tracking-tight text-[#1b382b] transition-all duration-700 ease-out"
              >
                <span className="block font-normal">{currentSlide.titleLine1}</span>
                <span className="block italic text-[#c96d53] font-light mt-1 sm:mt-1.5">
                  {currentSlide.titleLine2}
                </span>
                {currentSlide.titleLine3 && (
                  <span className="block font-normal mt-1">{currentSlide.titleLine3}</span>
                )}
              </h1>
            </div>

            {/* Description Narrative */}
            <p
              key={`hero-desc-${activeSlideIndex}`}
              className="mt-6 sm:mt-7 max-w-xl text-base sm:text-lg leading-relaxed text-[#19201c]/80 font-normal transition-opacity duration-700"
            >
              {currentSlide.description}
            </p>

            {/* Interactive Location Selector Chips */}
            <div className="mt-7 sm:mt-8">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#1b382b]/50 mb-2.5">
                Select Amsterdam Spot:
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {locationsData.map((loc, idx) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleLocationSelect(idx)}
                    className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-300 ${
                      activeSlideIndex === idx
                        ? "bg-[#1b382b] text-[#f7f3ec] shadow-md scale-[1.02]"
                        : "border border-[#1b382b]/15 bg-white/70 text-[#1b382b]/70 hover:border-[#1b382b]/40 hover:bg-white"
                    }`}
                  >
                    {loc.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 sm:mt-10 flex flex-wrap items-center gap-4 sm:gap-5">
              <a
                href="/#menu"
                onClick={handleSectionNavigate("menu")}
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1b382b] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#f7f3ec] shadow-[0_8px_25px_rgba(27,56,43,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#274938] hover:shadow-[0_12px_30px_rgba(27,56,43,0.26)]"
              >
                <LuUtensils size={14} className="text-[#f2d5bb]" />
                <span>{t("hero.primaryCta", { defaultValue: "Order Now" })}</span>
                <LuArrowRight
                  size={13}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>

              <a
                href="/#about"
                onClick={handleSectionNavigate("about")}
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-[#1b382b]/20 bg-white/50 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#1b382b] backdrop-blur-xs transition-all duration-300 hover:border-[#1b382b]/50 hover:bg-white hover:-translate-y-0.5"
              >
                <LuSparkles size={13} className="text-[#c96d53]" />
                <span>{t("hero.secondaryCta", { defaultValue: "Our Story" })}</span>
              </a>
            </div>

            {/* Social Proof & Hallmarks */}
            <div className="mt-8 pt-6 border-t border-[#1b382b]/10 flex flex-wrap items-center gap-5 text-xs text-[#19201c]/70">
              <div className="flex items-center gap-1.5 font-semibold text-[#1b382b]">
                <LuStar className="fill-[#cd792d] text-[#cd792d]" size={14} />
                <span>4.9 / 5.0</span>
                <span className="font-normal text-[#19201c]/60">(1,200+ Guest Reviews)</span>
              </div>
              <span className="hidden sm:inline text-[#1b382b]/20">•</span>
              <span className="font-medium">100% Wholesome</span>
              <span className="hidden sm:inline text-[#1b382b]/20">•</span>
              <span className="font-medium">Secret Hummus Recipe</span>
            </div>
          </div>

          {/* Right Column: Architectural Visual Arch Canvas */}
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-md xl:max-w-lg aspect-[4/5] overflow-hidden rounded-t-[10rem] sm:rounded-t-[14rem] rounded-b-[2.5rem] bg-[#1b382b] shadow-[0_25px_60px_rgba(27,56,43,0.16)] border-4 border-white/60">
              {/* Photo Slides with smooth crossfade & subtle scale */}
              {slides.map((slide, index) => (
                <div
                  key={`arch-photo-${index}`}
                  className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                    activeSlideIndex === index
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-105 pointer-events-none"
                  }`}
                >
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
                  {/* Subtle vignette gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/80 via-transparent to-black/20" />
                </div>
              ))}

              {/* Floating Top Badge */}
              <div className="absolute top-8 inset-x-0 flex justify-center z-10">
                <span className="rounded-full bg-black/40 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f7f3ec] backdrop-blur-md border border-white/20">
                  {currentSlide.highlight}
                </span>
              </div>

              {/* Floating Bottom Location Card */}
              <div className="absolute bottom-5 inset-x-5 z-10 rounded-2xl bg-white/90 p-4.5 backdrop-blur-xl shadow-lg border border-white/80 transition-all duration-500">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c96d53]">
                      {currentSlide.name}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1b382b] mt-0.5">
                      <LuMapPin size={12} className="text-[#c96d53] shrink-0" />
                      <span>{currentSlide.street}</span>
                    </div>
                    <p className="text-[11px] text-[#19201c]/60 mt-0.5">{currentSlide.postal}</p>
                  </div>

                  {/* Slide Prev/Next Arrows */}
                  <div className="flex items-center gap-1 shrink-0 mt-1">
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous image"
                      className="cursor-pointer h-7 w-7 rounded-full bg-[#1b382b]/10 flex items-center justify-center text-[#1b382b] transition hover:bg-[#1b382b] hover:text-[#f7f3ec]"
                    >
                      <LuChevronLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next image"
                      className="cursor-pointer h-7 w-7 rounded-full bg-[#1b382b]/10 flex items-center justify-center text-[#1b382b] transition hover:bg-[#1b382b] hover:text-[#f7f3ec]"
                    >
                      <LuChevronRight size={14} />
                    </button>
                  </div>
                </div>

                {/* Micro Progress Bar inside the card */}
                <div className="mt-3 flex items-center gap-1.5">
                  {slides.map((_, idx) => (
                    <button
                      key={`card-bar-${idx}`}
                      type="button"
                      onClick={() => setActiveSlideIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className="cursor-pointer flex-1 py-1"
                    >
                      <span
                        className={`block h-1 rounded-full transition-all duration-500 ${
                          activeSlideIndex === idx ? "bg-[#1b382b]" : "bg-[#1b382b]/15"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Location Architectural Address Ribbon */}
        <div className="mt-14 sm:mt-18 border-t border-[#1b382b]/10 pt-8 sm:pt-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
            {locationsData.map((loc, idx) => (
              <div
                key={`footer-loc-${loc.id}`}
                onClick={() => setActiveSlideIndex(idx)}
                className={`cursor-pointer rounded-2xl p-4 transition-all duration-300 ${
                  activeSlideIndex === idx
                    ? "bg-white/80 shadow-xs border border-[#1b382b]/10"
                    : "hover:bg-white/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#c96d53]">
                    0{idx + 1} • {loc.name}
                  </span>
                  <span className="text-[10px] text-[#1b382b]/40 font-mono">AMS</span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-[#1b382b]">{loc.street}</p>
                <p className="text-[11px] text-[#19201c]/60">{loc.postal}</p>
                <p className="mt-1 text-[11px] font-medium text-[#c96d53]">{loc.phone}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
