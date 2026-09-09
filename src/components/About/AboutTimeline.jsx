import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuSparkles, LuArrowRight, LuInfo } from "react-icons/lu";

export default function AboutTimeline() {
  const { t } = useTranslation();
  const [activeStep, setActiveStep] = useState(2); // Default to Mima Falafel (hero card)

  const milestones = [
    {
      id: "fire",
      step: "01",
      era: t("about.timeline.milestones.fire.era"),
      periodLabel: t("about.timeline.milestones.fire.period"),
      badge: t("about.timeline.milestones.fire.badge"),
      title: t("about.timeline.milestones.fire.title"),
      subtitle: t("about.timeline.milestones.fire.subtitle"),
      desc: t("about.timeline.milestones.fire.desc"),
      stampText: t("about.timeline.milestones.fire.stamp"),
      stampRotate: "-rotate-2",
      iconEmoji: "🔥",
      iconBg: "bg-[#c96d53]/10 text-[#c96d53] border-[#c96d53]/20",
      specList: [
        {
          label: t("about.timeline.labels.heatSource"),
          value: t("about.timeline.milestones.fire.specs.heat"),
        },
        {
          label: t("about.timeline.labels.crunchLevel"),
          value: t("about.timeline.milestones.fire.specs.crunch"),
        },
        {
          label: t("about.timeline.labels.tahiniStatus"),
          value: t("about.timeline.milestones.fire.specs.tahini"),
        },
      ],
      funFact: t("about.timeline.milestones.fire.funFact"),
    },
    {
      id: "fiets",
      step: "02",
      era: t("about.timeline.milestones.fiets.era"),
      periodLabel: t("about.timeline.milestones.fiets.period"),
      badge: t("about.timeline.milestones.fiets.badge"),
      title: t("about.timeline.milestones.fiets.title"),
      subtitle: t("about.timeline.milestones.fiets.subtitle"),
      desc: t("about.timeline.milestones.fiets.desc"),
      stampText: t("about.timeline.milestones.fiets.stamp"),
      stampRotate: "rotate-2",
      iconEmoji: "🚲",
      iconBg: "bg-[#1b382b]/10 text-[#1b382b] border-[#1b382b]/20",
      specList: [
        {
          label: t("about.timeline.labels.transitMode"),
          value: t("about.timeline.milestones.fiets.specs.transit"),
        },
        {
          label: t("about.timeline.labels.canalSpeed"),
          value: t("about.timeline.milestones.fiets.specs.speed"),
        },
        {
          label: t("about.timeline.labels.commuteSolved"),
          value: t("about.timeline.milestones.fiets.specs.commute"),
        },
      ],
      funFact: t("about.timeline.milestones.fiets.funFact"),
    },
    {
      id: "mima",
      step: "03",
      era: t("about.timeline.milestones.mima.era"),
      periodLabel: t("about.timeline.milestones.mima.period"),
      badge: t("about.timeline.milestones.mima.badge"),
      title: t("about.timeline.milestones.mima.title"),
      subtitle: t("about.timeline.milestones.mima.subtitle"),
      desc: t("about.timeline.milestones.mima.desc"),
      stampText: t("about.timeline.milestones.mima.stamp"),
      stampRotate: "-rotate-1",
      iconEmoji: "🥙",
      iconBg: "bg-[#f2d5bb]/20 text-[#f2d5bb] border-[#f2d5bb]/30",
      isHero: true,
      specList: [
        {
          label: t("about.timeline.labels.crunchScore"),
          value: t("about.timeline.milestones.mima.specs.crunch"),
        },
        {
          label: t("about.timeline.labels.interiorColor"),
          value: t("about.timeline.milestones.mima.specs.interior"),
        },
        {
          label: t("about.timeline.labels.craftedIn"),
          value: t("about.timeline.milestones.mima.specs.crafted"),
        },
      ],
      funFact: t("about.timeline.milestones.mima.funFact"),
    },
  ];

  const handleScrollToMenu = e => {
    e.preventDefault();
    const menuSection = document.getElementById("menu");
    if (menuSection) {
      menuSection.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.hash = "#menu";
    }
  };

  return (
    <div className="mt-10 sm:mt-20 lg:mt-24 rounded-2xl sm:rounded-3xl lg:rounded-[2.5rem] border border-[#1b382b]/15 bg-white/95 p-3.5 xs:p-4 sm:p-8 lg:p-12 shadow-2xs sm:shadow-sm relative overflow-hidden">
      {/* Background Decorative Graphic Stamps & Watermark */}
      <div
        className="pointer-events-none absolute -bottom-10 -right-8 select-none font-editorial text-[6rem] sm:text-[10rem] lg:text-[14rem] font-bold uppercase leading-none text-[#1b382b]/[0.025] rotate-[-4deg] z-0"
        aria-hidden="true"
      >
        timeline
      </div>

      <div className="relative z-10">
        {/* ========================================================================= */}
        {/* SECTION HEADER                                                            */}
        {/* ========================================================================= */}
        <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-14">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#c96d53]/30 bg-[#c96d53]/8 px-2.5 py-0.5 sm:px-3.5 sm:py-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#c96d53] mb-2 sm:mb-3.5 shadow-2xs">
            <LuSparkles size={11} className="text-[#c96d53] shrink-0 sm:w-[12px] sm:h-[12px]" />
            <span>{t("about.timeline.eyebrow", { defaultValue: "The Chronology of Taste" })}</span>
            <span className="text-[#1b382b]/40">•</span>
            <span className="text-[#1b382b]/70 font-mono">
              {t("about.timeline.scale", { defaultValue: "1M BCE ➔ 2026" })}
            </span>
          </div>

          <h3 className="font-editorial text-2xl xs:text-3xl sm:text-5xl lg:text-[3.4rem] font-light text-[#1b382b] tracking-tight leading-[1.1] sm:leading-[1.08]">
            {t("about.timeline.heading", {
              defaultValue: "Most Important Events in Human History?",
            })}
          </h3>

          <p className="mt-2 sm:mt-3.5 text-xs sm:text-sm md:text-base text-[#19201c]/75 font-light max-w-xl mx-auto leading-relaxed">
            {t("about.timeline.subheading", {
              defaultValue:
                "From discovering how to cook over flame to cycling through Amsterdam's canal rings, history was really just setting the stage for Mima's crispy green falafel.",
            })}
          </p>
        </div>

        {/* ========================================================================= */}
        {/* MOBILE: COMPACT INTERACTIVE ERA SWITCHER BAR                              */}
        {/* ========================================================================= */}
        <div className="flex md:hidden items-center justify-between gap-1 p-1 bg-[#1b382b]/6 rounded-2xl border border-[#1b382b]/10 mb-4">
          {milestones.map((item, idx) => {
            const isActive = activeStep === idx;
            return (
              <button
                key={`mobile-tab-${item.id}`}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`flex-1 py-1.5 px-1 rounded-xl text-center transition-all duration-300 cursor-pointer flex items-center justify-center gap-1 ${
                  isActive
                    ? item.isHero
                      ? "bg-[#1b382b] text-[#f2d5bb] font-bold shadow-xs"
                      : "bg-[#1b382b] text-white font-bold shadow-xs"
                    : "text-[#1b382b]/70 hover:text-[#1b382b] font-medium"
                }`}
              >
                <span className="text-xs">{item.iconEmoji}</span>
                <span className="text-[10px] font-mono uppercase tracking-tight truncate">
                  {item.step} {item.title.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* DESKTOP & TABLET: CONNECTED TIMELINE PROGRESS TRACK                       */}
        {/* ========================================================================= */}
        <div className="hidden md:block mb-10">
          <div className="relative max-w-4xl mx-auto px-6">
            {/* Background Connecting Axis Bar */}
            <div className="relative h-1.5 w-full bg-[#1b382b]/10 rounded-full overflow-hidden">
              {/* Active Fill Track */}
              <div
                className="h-full bg-gradient-to-r from-[#c96d53] via-[#1b382b] to-[#c96d53] rounded-full transition-all duration-500 ease-out"
                style={{
                  width: activeStep === 0 ? "20%" : activeStep === 1 ? "50%" : "100%",
                }}
              />
            </div>

            {/* Step Milestones along the axis */}
            <div className="relative -mt-4.5 flex justify-between items-center">
              {milestones.map((item, idx) => {
                const isActive = activeStep === idx;
                const isCompleted = activeStep >= idx;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className="group flex flex-col items-center focus:outline-hidden cursor-pointer"
                  >
                    {/* Circle Node */}
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all duration-300 shadow-xs ${
                        isActive
                          ? item.isHero
                            ? "bg-[#1b382b] border-[#c96d53] text-[#f2d5bb] scale-125 ring-4 ring-[#c96d53]/20"
                            : "bg-[#1b382b] border-[#1b382b] text-white scale-115 ring-4 ring-[#1b382b]/15"
                          : isCompleted
                            ? "bg-[#1b382b] border-[#1b382b] text-[#f7f3ec]"
                            : "bg-white border-[#1b382b]/30 text-[#1b382b]/60 hover:border-[#1b382b]"
                      }`}
                    >
                      <span className="text-[11px] font-mono font-bold">{item.step}</span>
                    </div>

                    {/* Step Label Below Node */}
                    <div className="mt-2.5 text-center">
                      <span
                        className={`block text-[10px] font-mono font-bold uppercase tracking-wider transition-colors duration-200 ${
                          isActive
                            ? "text-[#c96d53]"
                            : "text-[#1b382b]/60 group-hover:text-[#1b382b]"
                        }`}
                      >
                        {item.era}
                      </span>
                      <span className="text-[11px] font-bold text-[#1b382b] block mt-0.5">
                        {item.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3 BALANCED EPOCH CARDS (Desktop 3-Column / Mobile Stacked)                 */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6 items-stretch">
          {milestones.map((item, idx) => {
            const isActive = activeStep === idx;
            const isHero = item.isHero;

            return (
              <div
                key={item.id}
                onClick={() => setActiveStep(idx)}
                onMouseEnter={() => setActiveStep(idx)}
                className={`group relative rounded-2xl sm:rounded-3xl p-3.5 xs:p-4 sm:p-6 lg:p-7 flex flex-col justify-between transition-all duration-400 cursor-pointer overflow-hidden border ${
                  isHero
                    ? "bg-[#1b382b] text-[#f7f3ec] border-[#1b382b] shadow-[0_12px_28px_rgba(27,56,43,0.18)] sm:shadow-[0_16px_36px_rgba(27,56,43,0.2)] hover:shadow-[0_20px_45px_rgba(27,56,43,0.3)] hover:-translate-y-0.5 sm:hover:-translate-y-1"
                    : isActive
                      ? "bg-white border-[#1b382b]/30 shadow-md sm:shadow-lg -translate-y-0.5 sm:-translate-y-1"
                      : "bg-[#f7f3ec]/60 border-[#1b382b]/12 hover:bg-white hover:border-[#1b382b]/25 hover:shadow-md hover:-translate-y-0.5"
                }`}
              >
                {/* Subtle Inner Glow for Hero Card */}
                {isHero && (
                  <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#c96d53]/20 blur-2xl" />
                )}

                <div>
                  {/* Top Bar: Era Badge & Hand-Drawn Stamp */}
                  <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-2.5 sm:mb-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full px-2 py-0.5 sm:px-2.5 sm:py-0.5 text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider border ${
                          isHero
                            ? "bg-[#c96d53] text-[#f7f3ec] border-[#c96d53]"
                            : "bg-[#1b382b]/8 text-[#1b382b] border-[#1b382b]/15"
                        }`}
                      >
                        {t("about.timeline.labels.era", {
                          step: item.step,
                          defaultValue: `ERA ${item.step}`,
                        })}
                      </span>
                      <span
                        className={`text-[9px] sm:text-[10px] font-mono font-semibold uppercase ${
                          isHero ? "text-[#f2d5bb]/80" : "text-[#1b382b]/60"
                        }`}
                      >
                        {item.era}
                      </span>
                    </div>

                    {/* Stamp / Sticker */}
                    <span
                      className={`inline-block text-[8px] sm:text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 sm:px-2 sm:py-0.5 rounded-md sm:rounded-lg border shadow-2xs ${item.stampRotate} ${
                        isHero
                          ? "bg-[#f2d5bb] text-[#1b382b] border-[#f2d5bb] font-extrabold"
                          : "bg-white text-[#c96d53] border-[#c96d53]/30"
                      }`}
                    >
                      {item.stampText}
                    </span>
                  </div>

                  {/* Visual Icon Badge */}
                  <div className="flex items-center gap-2.5 sm:gap-3.5 my-2 sm:my-3">
                    <div
                      className={`relative flex h-11 w-11 xs:h-12 xs:w-12 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border text-2xl xs:text-3xl sm:text-4xl shadow-2xs transition-transform duration-300 group-hover:scale-105 sm:group-hover:scale-110 ${
                        item.iconBg
                      }`}
                    >
                      <span>{item.iconEmoji}</span>
                    </div>

                    <div>
                      <span
                        className={`text-[8px] sm:text-[9px] font-mono font-bold uppercase tracking-[0.14em] sm:tracking-[0.18em] block ${
                          isHero ? "text-[#f2d5bb]" : "text-[#c96d53]"
                        }`}
                      >
                        {item.badge}
                      </span>
                      <h4
                        className={`font-editorial text-lg xs:text-xl sm:text-2xl font-medium leading-tight mt-0.5 ${
                          isHero ? "text-white" : "text-[#1b382b]"
                        }`}
                      >
                        {item.title}
                      </h4>
                    </div>
                  </div>

                  {/* Subtitle & Narrative */}
                  <p
                    className={`text-[11px] sm:text-xs font-medium italic mt-1 sm:mt-2 ${
                      isHero ? "text-[#f2d5bb]" : "text-[#c96d53]"
                    }`}
                  >
                    “{item.subtitle}”
                  </p>

                  <p
                    className={`mt-1.5 sm:mt-2.5 text-xs sm:text-[13px] leading-relaxed font-light ${
                      isHero ? "text-white/85" : "text-[#19201c]/75"
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>

                {/* Card Bottom: Cheeky Spec Sheet & Fun Fact */}
                <div className="mt-3.5 sm:mt-5 pt-3 sm:pt-4 border-t border-current/10">
                  {/* Spec Row Grid */}
                  <div
                    className={`rounded-xl sm:rounded-2xl p-2.5 sm:p-3 text-[10px] sm:text-[11px] space-y-1 sm:space-y-1.5 ${
                      isHero
                        ? "bg-black/25 text-white/90 border border-white/10"
                        : "bg-white/80 text-[#19201c]/80 border border-[#1b382b]/10"
                    }`}
                  >
                    {item.specList.map((spec, sIdx) => (
                      <div key={sIdx} className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono text-[9px] sm:text-[10px] uppercase ${
                            isHero ? "text-white/60" : "text-[#19201c]/55"
                          }`}
                        >
                          {spec.label}
                        </span>
                        <span className="font-bold text-[10px] sm:text-[11px] text-right">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Fun Fact Footer Line */}
                  <div className="mt-2 sm:mt-2.5 flex items-start gap-1 sm:gap-1.5 px-0.5 sm:px-1">
                    <LuInfo
                      size={11}
                      className={`shrink-0 mt-0.5 sm:w-[12px] sm:h-[12px] ${
                        isHero ? "text-[#f2d5bb]" : "text-[#c96d53]"
                      }`}
                    />
                    <p
                      className={`text-[9px] sm:text-[10px] leading-tight font-light ${
                        isHero ? "text-white/70" : "text-[#19201c]/60"
                      }`}
                    >
                      {item.funFact}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* BOTTOM CALLOUT & CONCLUSION BANNER                                        */}
        {/* ========================================================================= */}
        <div className="mt-6 sm:mt-10 rounded-xl sm:rounded-3xl border border-[#1b382b]/15 bg-[#f7f3ec] p-3.5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#1b382b] text-[#f2d5bb] text-base sm:text-lg shadow-2xs">
              🥙
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#1b382b]">
                {t("about.timeline.conclusionTitle", {
                  defaultValue: "Historical Conclusion: Humanity Has Peaked.",
                })}
              </p>
              <p className="text-[11px] sm:text-xs text-[#19201c]/70 font-light mt-0.5">
                {t("about.timeline.conclusionDesc", {
                  defaultValue:
                    "Taste the delicious culmination of a million years of evolution fresh daily in Amsterdam.",
                })}
              </p>
            </div>
          </div>

          <a
            href="#menu"
            onClick={handleScrollToMenu}
            className="group inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-[#1b382b] px-4 py-2 sm:px-5 sm:py-2.5 text-xs font-bold text-[#f7f3ec] shadow-sm hover:bg-[#c96d53] transition-all duration-300 self-stretch sm:self-auto justify-center cursor-pointer"
          >
            <span>{t("about.timeline.cta", { defaultValue: "Explore The Menu" })}</span>
            <LuArrowRight
              size={12}
              className="transition-transform duration-300 group-hover:translate-x-1 sm:w-[13px] sm:h-[13px]"
            />
          </a>
        </div>
      </div>
    </div>
  );
}
