import { useState } from "react";
import { LuPhoneCall, LuUtensilsCrossed } from "react-icons/lu";
import { navSections, Restaurant_Phone } from "../../utils/constants";
import setAppLanguage from "../../utils/i18nHelper";
import { useTranslation } from "react-i18next";
import LangDropdown from "../LangDropdown/LangDropdown";

const languages = [
  {
    code: "en",
    shortLabel: "EN",
    label: "English",
    flagSrc: "/flag-gb.png",
    flagAlt: "English",
  },
  {
    code: "nl",
    shortLabel: "NL",
    label: "Dutch",
    flagSrc: "/flag-nl.png",
    flagAlt: "Nederlands",
  },
];

export default function Navbar({ navigateToSection }) {
  const { t } = useTranslation();
  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");

  const handleLangChange = language => {
    setLang(language);
    setAppLanguage(language);
  };

  return (
    <nav
      id="navbar"
      className="sticky top-0 z-50 border-b border-black/5 bg-(--color-background)/95 backdrop-blur-md"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        <button
          type="button"
          className="cursor-pointer rounded-full"
          onClick={() => navigateToSection("home")}
          aria-label="Go to home"
        >
          <img
            src="/belqees-logo.png"
            alt="Belqees logo"
            className="h-16 w-16 rounded-full border-2 border-(--color-highlight) object-cover shadow-sm sm:h-20 sm:w-20 lg:h-24 lg:w-24"
          />
        </button>

        <div className="hidden flex-1 items-center justify-center gap-7 lg:flex">
          {navSections.map(section => (
            <button
              key={section}
              type="button"
              onClick={() => navigateToSection(section)}
              className={
                "cursor-pointer text-lg font-semibold tracking-wide transition-colors duration-200 text-(--color-text-main) hover:text-(--color-text-highlight)"
              }
            >
              <span className="inline-flex items-center gap-1">{t(`navbar.${section}`)}</span>
            </button>
          ))}
        </div>

        <div className="hidden items-center gap-7 xl:flex">
          <button
            type="button"
            onClick={() => navigateToSection("reservation")}
            className="cursor-pointer rounded-2xl bg-(--color-highlight) px-10 py-4 text-lg font-semibold text-(--color-background) shadow-[0_12px_25px_rgba(87,16,32,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(87,16,32,0.32)]"
          >
            {t("navbar.reservationBtn")}
          </button>

          <a
            href={`tel:${Restaurant_Phone}`}
            className="flex items-center gap-3 text-(--color-highlight)"
            aria-label={`Call ${Restaurant_Phone}`}
          >
            <span className="rounded-full border border-(--color-highlight)/20 bg-white/40 p-2.5">
              <LuUtensilsCrossed size={21} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-(--color-text-main)/55">
                Call Now
              </span>
              <span className="text-[2rem] font-bold tracking-tight">{Restaurant_Phone}</span>
            </span>
          </a>
        </div>

        <LangDropdown
          value={lang}
          options={languages}
          onChange={handleLangChange}
          className="hidden lg:block"
        />

        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={`tel:${Restaurant_Phone}`}
            aria-label={`Call ${Restaurant_Phone}`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-(--color-highlight)/25 text-(--color-highlight)"
          >
            <LuPhoneCall size={17} />
          </a>
          <button
            type="button"
            onClick={() => navigateToSection("menu")}
            className="cursor-pointer rounded-xl bg-(--color-highlight) px-4 py-2 text-sm font-semibold text-(--color-background) shadow-[0_8px_15px_rgba(87,16,32,0.25)]"
          >
            {t("navbar.reservationBtn")}
          </button>

          <LangDropdown compact value={lang} options={languages} onChange={handleLangChange} />
        </div>
      </div>

      <div className="border-t border-black/5 px-3 pb-3 pt-2 lg:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {navSections.map(section => (
            <button
              key={section}
              type="button"
              onClick={() => navigateToSection(section)}
              className={
                "cursor-pointer text-sm font-semibold tracking-wide text-(--color-text-main)"
              }
            >
              {t(`navbar.${section}`)}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
