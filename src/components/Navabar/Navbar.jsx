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
          <a
            href="https://www.thuisbezorgd.nl/menu/belqees-restaurant-cafe-mtaam-okafyh-blkys?pemid=mini"
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 cursor-pointer rounded-2xl bg-(--color-highlight) px-5 py-2 text-lg font-semibold text-(--color-background) shadow-[0_12px_25px_rgba(87,16,32,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(87,16,32,0.32)]"
          >
            <img src="/thuisbezorgd-logo-white.svg" className="h-full w-full" />
          </a>
          <button
            type="button"
            onClick={() => navigateToSection("reservation")}
            className="h-12 cursor-pointer rounded-2xl bg-(--color-highlight) px-5 py-2 text-lg font-semibold text-(--color-background) shadow-[0_12px_25px_rgba(87,16,32,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(87,16,32,0.32)]"
          >
            {t("navbar.reservationBtn")}
          </button>
        </div>

        <LangDropdown
          value={lang}
          options={languages}
          onChange={handleLangChange}
          className="hidden lg:block"
        />

        <div className="flex items-center gap-2 lg:hidden">
          <a
            href="https://www.thuisbezorgd.nl/menu/belqees-restaurant-cafe-mtaam-okafyh-blkys?pemid=mini"
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 cursor-pointer rounded-2xl bg-(--color-highlight) px-5 py-2 text-lg font-semibold text-(--color-background) shadow-[0_12px_25px_rgba(87,16,32,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(87,16,32,0.32)]"
          >
            <img src="/thuisbezorgd-logo-white.svg" className="h-full w-full" />
          </a>
          <button
            type="button"
            onClick={() => navigateToSection("reservation")}
            className="cursor-pointer rounded-xl bg-(--color-highlight) px-4 py-2 text-sm font-semibold text-(--color-background) shadow-[0_8px_15px_rgba(87,16,32,0.25)]"
          >
            {t("navbar.reservationBtn")}
          </button>
        </div>
      </div>

      <div className="border-t border-black/5 px-3 pb-3 pt-2 lg:hidden overflow-x-auto overflow-y-hidden">
        <div className="mx-auto flex min-w-max max-w-7xl flex-nowrap items-center justify-start gap-4 whitespace-nowrap">
          {navSections.map(section => (
            <button
              key={section}
              type="button"
              onClick={() => navigateToSection(section)}
              className={
                "shrink-0 cursor-pointer text-sm font-semibold tracking-wide text-(--color-text-main)"
              }
            >
              {t(`navbar.${section}`)}
            </button>
          ))}
          <div className="shrink-0">
            <LangDropdown compact value={lang} options={languages} onChange={handleLangChange} />
          </div>
        </div>
      </div>
    </nav>
  );
}
