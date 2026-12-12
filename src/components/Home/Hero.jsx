import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuArrowRight, LuClock3 } from "react-icons/lu";
import { getOpenStatus } from "../../utils/storeHours";

const TICKER_ITEMS = [
  "Warm Cookie Dough",
  "Loaded Brownie Bar",
  "Thick Milkshakes",
  "Soft Serve Cups",
  "Karak Chai & Hot Choc",
  "Open Daily 5PM – 2AM",
  "Park Royal · W3 0TE",
];

export default function Hero() {
  const { t } = useTranslation();
  const [status, setStatus] = useState(() => getOpenStatus());

  useEffect(() => {
    const id = setInterval(() => setStatus(getOpenStatus()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section
      id="home"
      className="on-dark relative isolate overflow-hidden bg-cabin-dark pt-24 text-white"
    >
      {/* Main Hero Stage */}
      <div className="wrap grid items-center gap-6 py-6 sm:py-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8 lg:py-8">
        {/* Left: Clean Poster Typography & Actions */}
        <div className="hero-text relative z-10 flex max-w-2xl flex-col items-start justify-center gap-4 sm:gap-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-md sm:text-sm">
            <span className="relative flex h-2.5 w-2.5">
              {status.isOpen && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22c55e] opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2.5 w-2.5 rounded-full ${status.isOpen ? "bg-[#22c55e]" : "bg-yolk"
                  }`}
              />
            </span>
            {status.isOpen ? t("home.hero.open_now") : t("home.hero.opens_at")}
          </span>

          <h1 className="sign-type sign-on m-0 flex flex-col gap-4 text-[clamp(3rem,13vw,5.5rem)] text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.55)] sm:gap-5">
            <span className="block">{t("home.hero.title")}</span>
            <span className="block text-[clamp(1.35rem,3.6vw,2.15rem)] tracking-normal text-yolk">
              Warm. Loaded. Late Night.
            </span>
          </h1>

          <p className="m-0 max-w-[44ch] text-[17px] leading-normal text-white md:text-lg">
            {t("home.hero.body")}
          </p>

          {/* Primary + Secondary CTAs */}
          <div className="flex w-full flex-col gap-3.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/menu"
              className="btn group w-full px-9 transition-transform duration-150 hover:-translate-y-0.5 sm:w-auto"
            >
              <span>{t("home.hero.cta")}</span>
              <LuArrowRight
                className="h-5 w-5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <a
              href="#visit"
              className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-full border-2 border-white/25 bg-white/8 px-8 text-base font-extrabold text-white backdrop-blur-xs transition duration-150 hover:border-yolk hover:bg-yolk hover:text-night sm:w-auto"
            >
              <LuClock3 className="h-4 w-4" aria-hidden="true" />
              <span>Pull up till 2AM</span>
            </a>
          </div>
        </div>

        {/* Right: Static 3D Dessert Showcase blended into the cabin background */}
        <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center sm:max-w-[410px] lg:max-w-[440px]">
          <img
            src="/sns/hero-3d.jpg"
            alt="3D render of a Biscoff milkshake, cookie dough tart with soft serve, and chocolate brownies"
            fetchPriority="high"
            className="aspect-[5/6] w-full object-cover object-[50%_46%] [mask-image:radial-gradient(ellipse_at_center,black_68%,transparent_98%)]"
          />
        </div>
      </div>

      {/* Graphic Yolk Marquee Strip anchoring the bottom edge */}
      <div className="relative z-10 border-y-2 border-night bg-yolk py-2.5 text-night">
        <div className="sns-marquee-track items-center gap-6">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="sign-type inline-flex shrink-0 items-center gap-5 text-base tracking-wide text-night sm:text-lg"
            >
              <span>{item}</span>
              <span aria-hidden="true" className="text-cabin">
                ★
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
