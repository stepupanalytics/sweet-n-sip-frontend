import { useEffect, useState } from "react";
import { navSections } from "../../utils/constants";
import setAppLanguage from "../../utils/i18nHelper";
import { useTranslation } from "react-i18next";
import { LuArrowUpRight, LuMenu, LuUtensils, LuX } from "react-icons/lu";

export default function Navbar({ navigateToSection }) {
  const { t } = useTranslation();
  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLangToggle = newLang => {
    setLang(newLang);
    setAppLanguage(newLang);
  };

  const handleNavClick = section => {
    setMobileMenuOpen(false);
    if (navigateToSection) {
      navigateToSection(section);
    }
  };

  return (
    <header
      id="navbar"
      className={`sticky top-0 z-50 w-full transition-all duration-400 ${
        isScrolled
          ? "bg-[#f2d5bb]/95 py-3 shadow-[0_4px_24px_rgba(27,56,43,0.08)] backdrop-blur-md border-b border-[#1b382b]/12"
          : "bg-[#f2d5bb] py-4 sm:py-5 border-b border-[#1b382b]/8"
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-12">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNavClick("home")}
          className="group flex cursor-pointer items-center gap-3 transition-opacity duration-300 hover:opacity-85"
          aria-label="Mima Home"
        >
          <img
            src="/61bcb6e4f68b4dd3a2fd59ae_Mima_Primary_Logo_Dark_Green-p-500.png"
            alt="Mima Mediterranean Logo"
            className="h-10 sm:h-11 lg:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </button>

        {/* Center Desktop Navigation */}
        <nav className="hidden items-center gap-8 lg:flex xl:gap-11" aria-label="Main Navigation">
          {navSections.map(section => (
            <button
              key={section}
              type="button"
              onClick={() => handleNavClick(section)}
              className="cursor-pointer text-[12px] font-semibold uppercase tracking-[0.2em] text-[#1b382b]/85 transition-colors duration-300 hover:text-[#1b382b] hover:underline hover:underline-offset-8"
            >
              {t(`navbar.${section}`)}
            </button>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Language Switcher: Minimalist inline toggle */}
          <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-[#1b382b]/70">
            <button
              type="button"
              onClick={() => handleLangToggle("en")}
              className={`cursor-pointer transition-colors ${
                lang === "en"
                  ? "font-bold text-[#1b382b] underline underline-offset-4"
                  : "hover:text-[#1b382b]"
              }`}
            >
              EN
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => handleLangToggle("nl")}
              className={`cursor-pointer transition-colors ${
                lang === "nl"
                  ? "font-bold text-[#1b382b] underline underline-offset-4"
                  : "hover:text-[#1b382b]"
              }`}
            >
              NL
            </button>
          </div>

          {/* Minimalist Luxury Order CTA */}
          <button
            type="button"
            onClick={() => handleNavClick("menu")}
            className="hidden sm:inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1b382b] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f7f3ec] shadow-xs transition-all duration-300 hover:bg-[#274938] hover:shadow-[0_6px_18px_rgba(27,56,43,0.2)] hover:-translate-y-0.5"
          >
            <LuUtensils size={13} className="text-[#f2d5bb]" />
            <span>{t("navbar.orderBtn", { defaultValue: "Order Now" })}</span>
          </button>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center text-[#1b382b] transition-colors lg:hidden"
          >
            {mobileMenuOpen ? <LuX size={24} /> : <LuMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-400 ease-in-out ${
          mobileMenuOpen
            ? "max-h-[520px] opacity-100 border-t border-[#1b382b]/12 bg-[#f2d5bb]"
            : "max-h-0 opacity-0 pointer-events-none"
        }`}
      >
        <div className="px-6 py-8 flex flex-col justify-between">
          <div className="flex flex-col gap-4">
            {navSections.map(section => (
              <button
                key={section}
                type="button"
                onClick={() => handleNavClick(section)}
                className="flex items-center justify-between py-2 text-left font-editorial text-2xl font-medium tracking-wide text-[#1b382b] transition-colors hover:text-[#c96d53]"
              >
                <span>{t(`navbar.${section}`)}</span>
                <LuArrowUpRight size={18} className="text-[#1b382b]/40" />
              </button>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-[#1b382b]/12 flex flex-col gap-4">
            <div className="text-[11px] uppercase tracking-[0.18em] text-[#1b382b]/70 font-semibold">
              Amsterdam: West · De Pijp · Zuidas
            </div>

            <button
              type="button"
              onClick={() => handleNavClick("menu")}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1b382b] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#f7f3ec] transition-all hover:bg-[#274938]"
            >
              <LuUtensils size={14} className="text-[#f2d5bb]" />
              <span>{t("navbar.orderBtn", { defaultValue: "Order Now" })}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
