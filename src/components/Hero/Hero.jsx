import { useEffect, useMemo, useRef, useState } from "react";
import { LuArrowRight, LuSparkles } from "react-icons/lu";
import { useTranslation } from "react-i18next";

const AUTO_PLAY_DELAY = 10000;

const slideMedia = [
  { imageSrc: "/hero-bg1.png" },
  { imageSrc: "/hero-bg2.png" },
  { imageSrc: "/hero-bg3.png" },
];

const fallbackSlides = [
  {
    eyebrow: "Yemeni Fine Dining",
    title: "Tradition On The Plate, Elegance In Every Bite",
    description:
      "Step into Belqees for slow-cooked Yemeni classics, thoughtful service, and a warm table made for memorable meals.",
    pillars: ["Slow-Cooked Signatures", "House-Ground Spices", "Warm Hospitality"],
    badge: "Chef Signature",
    note: "Lamb mandi and aromatic basmati layered with saffron and hawaij.",
    imageAlt: "Belqees signature mandi platter",
  },
  {
    eyebrow: "Evening Ambience",
    title: "A Calm Space For Gatherings, Celebrations, And Conversations",
    description:
      "From family dinners to special moments, our dining room is designed for comfort, rhythm, and a refined evening.",
    pillars: ["Intimate Seating", "Refined Service", "Soft Lighting"],
    badge: "Dining Ambience",
    note: "Crafted interiors and warm textures create an inviting atmosphere.",
    imageAlt: "Belqees restaurant interior",
  },
  {
    eyebrow: "Curated Menu",
    title: "From Charcoal-Grilled Classics To Slow-Braised Comforts",
    description:
      "Each section of our menu balances depth, freshness, and heritage so every course feels complete and intentional.",
    pillars: ["Fresh Flatbread", "Balanced Spices", "Shareable Platters"],
    badge: "Guest Favorite",
    note: "Mix grills, rich stews, and fresh sides prepared daily.",
    imageAlt: "Belqees grilled specialties",
  },
];

export default function Hero({ navigateToSection }) {
  const { t } = useTranslation();
  const translatedSlides = t("hero.slides", { returnObjects: true });
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const hasStartedAutoplayRef = useRef(false);

  const slides = useMemo(() => {
    const sourceSlides = Array.isArray(translatedSlides) ? translatedSlides : fallbackSlides;

    return slideMedia.map((media, index) => {
      const sourceSlide = sourceSlides[index] || fallbackSlides[index];
      const fallbackSlide = fallbackSlides[index];

      return {
        ...fallbackSlide,
        ...sourceSlide,
        pillars: Array.isArray(sourceSlide?.pillars) ? sourceSlide.pillars : fallbackSlide.pillars,
        ...media,
      };
    });
  }, [translatedSlides]);

  useEffect(() => {
    if (!slides.length) return undefined;
    if (isPaused) return undefined;

    const intervalId = window.setInterval(() => {
      hasStartedAutoplayRef.current = true;
      setActiveSlideIndex(previous => (previous + 1) % slides.length);
    }, AUTO_PLAY_DELAY);

    return () => window.clearInterval(intervalId);
  }, [isPaused, slides.length]);

  if (!slides.length) return null;

  const handleSectionNavigate = section => event => {
    if (!navigateToSection) return;
    event.preventDefault();
    navigateToSection(section);
  };

  const handleSlideSelect = index => {
    setActiveSlideIndex(index);
  };

  const handleMouseEnter = () => {
    if (!hasStartedAutoplayRef.current) return;
    setIsPaused(true);
  };

  const handleMouseLeave = () => {
    setIsPaused(false);
  };

  return (
    <section
      id="home"
      className="relative isolate w-full overflow-hidden bg-(--color-background)"
      aria-roledescription="carousel"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_22%,rgba(234,140,37,0.1),transparent_36%),radial-gradient(circle_at_84%_74%,rgba(87,16,32,0.11),transparent_44%)]" />
        <div className="absolute inset-0 opacity-[0.125] bg-[linear-gradient(to_right,rgba(87,16,32,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(87,16,32,0.05)_1px,transparent_1px)] bg-size-[34px_34px]" />
      </div>

      <div
        className="relative h-[80vh] w-full overflow-hidden bg-(--color-component-background)"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {slides.map((slide, index) => (
          <img
            key={`${slide.imageSrc}-${index}`}
            src={slide.imageSrc}
            alt={slide.imageAlt}
            loading={index === 0 ? "eager" : "lazy"}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-1400 ${
              activeSlideIndex === index ? "scale-100 opacity-100" : "scale-110 opacity-0"
            }`}
          />
        ))}

        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(250,241,232,0.9)_0%,rgba(250,241,232,0.74)_38%,rgba(250,241,232,0.42)_60%,rgba(250,241,232,0)_84%)]" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-(--color-highlight)/20 via-(--color-highlight)/6 to-(--color-text-highlight)/10" />

        <div className="relative z-10 h-[80vh]">
          <div className="relative mx-auto h-full w-full max-w-448 px-6 pb-8 pt-8 sm:px-10 sm:pb-10 sm:pt-10 lg:px-16 lg:pb-12 lg:pt-12">
            {slides.map((slide, index) => (
              <article
                key={`${slide.title}-${index}`}
                className={`absolute inset-0 flex h-full flex-col items-center justify-center gap-8 px-6 pb-8 pt-8 text-center transition-all duration-700 sm:px-10 sm:pb-10 sm:pt-10 lg:px-14 lg:pb-12 lg:pt-12 ${
                  activeSlideIndex === index
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-5 opacity-0"
                }`}
                aria-hidden={activeSlideIndex !== index}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <p className="inline-flex w-max items-center gap-2 rounded-full border border-(--color-highlight)/20 bg-(--color-background)/82 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-(--color-highlight)">
                      <LuSparkles size={13} />
                      {slide.eyebrow}
                    </p>
                  </div>

                  <h1 className="mx-auto mt-7 max-w-[22ch] text-[clamp(1.45rem,3.85vw,3.8rem)] font-bold leading-[0.92] tracking-tight text-(--color-text-main) text-balance">
                    {slide.title}
                  </h1>
                </div>

                <div className="w-full max-w-[106ch]">
                  <p className="mx-auto text-base leading-relaxed text-(--color-text-main)/82 sm:text-lg">
                    {slide.description}
                  </p>

                  <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                    {slide.pillars.map(item => (
                      <span
                        key={item}
                        className="rounded-full border border-(--color-highlight)/16 bg-(--color-background)/68 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.13em] text-(--color-text-main)/84 backdrop-blur-[1px]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    <a
                      href="/#reservation"
                      onClick={handleSectionNavigate("reservation")}
                      className="inline-flex items-center justify-center rounded-xl bg-(--color-highlight) px-6 py-3 text-sm font-semibold text-(--color-background) shadow-[0_16px_30px_rgba(87,16,32,0.3)] transition duration-200 hover:-translate-y-0.5 hover:bg-(--color-text-main) sm:text-base"
                    >
                      {t("hero.primaryCta")}
                    </a>

                    <a
                      href="/#gallery"
                      onClick={handleSectionNavigate("gallery")}
                      className="inline-flex items-center gap-2 rounded-xl border border-(--color-highlight)/25 bg-(--color-background)/62 px-6 py-3 text-sm font-semibold text-(--color-text-main) backdrop-blur-[2px] transition duration-200 hover:border-(--color-highlight)/45 hover:bg-(--color-background)/82 sm:text-base"
                    >
                      {t("hero.secondaryCta")}
                      <LuArrowRight size={16} />
                    </a>
                  </div>

                  <div className="mt-4 flex items-center justify-center gap-2.5">
                    {slides.map((indicatorSlide, indicatorIndex) => (
                      <button
                        key={`${indicatorSlide.title}-left-indicator-${indicatorIndex}`}
                        type="button"
                        onClick={() => handleSlideSelect(indicatorIndex)}
                        aria-label={t("hero.slideIndicatorAria", { index: indicatorIndex + 1 })}
                        aria-pressed={activeSlideIndex === indicatorIndex}
                        className="cursor-pointer rounded-full p-1"
                      >
                        <span className="block h-1.5 w-11 overflow-hidden rounded-full bg-(--color-highlight)/22">
                          <span
                            className={`block h-full bg-(--color-text-highlight) ${
                              activeSlideIndex === indicatorIndex
                                ? "w-full transition-[width] duration-10000 ease-linear"
                                : "w-0 transition-none"
                            }`}
                            style={
                              activeSlideIndex === indicatorIndex
                                ? { transitionDuration: `${AUTO_PLAY_DELAY}ms` }
                                : undefined
                            }
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
