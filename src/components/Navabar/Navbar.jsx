import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "../../translations/en";
import { LuMenu, LuShoppingBag, LuX } from "react-icons/lu";
import { useCart } from "../../context/CartContext";
import { Restaurant_Name } from "../../utils/constants";

const linkClass = ({ isActive }) =>
  `rounded-full px-3.5 py-2 text-sm font-bold tracking-tight transition-colors duration-150 sm:px-4 sm:text-[15px] ${
    isActive
      ? "bg-rose/75 text-cabin"
      : "text-night/85 hover:bg-blush/80 hover:text-cabin"
  }`;

const mobileLinkClass = ({ isActive }) =>
  `flex w-full items-center justify-between rounded-2xl px-4 py-3 text-base font-bold tracking-tight transition-colors duration-150 ${
    isActive
      ? "bg-rose/75 text-cabin"
      : "text-night/90 hover:bg-blush/80 hover:text-cabin"
  }`;

export default function Navbar({ navigateToSection }) {
  const { t } = useTranslation();
  const { itemCount, openCart } = useCart();
  const { pathname, hash } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname, hash]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handlePointerDown = event => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = event => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const go = id => event => {
    event.preventDefault();
    setMenuOpen(false);
    navigateToSection?.(id);
  };

  return (
    <header
      ref={headerRef}
      id="navbar"
      className="fixed inset-x-0 top-0 z-50 border-b border-cabin/10 bg-milk/92 shadow-[0_1px_12px_rgba(38,16,27,0.05)] backdrop-blur-md"
    >
      <div className="wrap flex h-24 items-center justify-between gap-4">
        <Link
          to="/"
          onClick={go("home")}
          className="flex shrink-0 items-center overflow-hidden rounded-full transition-transform duration-200 hover:scale-[1.03]"
          aria-label={`${Restaurant_Name} home`}
        >
          <img
            src="/sns/logo.webp"
            alt={Restaurant_Name}
            width="92"
            height="92"
            className="h-[88px] w-[88px] scale-[1.12] rounded-full object-contain sm:h-[92px] sm:w-[92px]"
          />
        </Link>

        <div className="flex items-center gap-2">
          <nav aria-label="Main" className="hidden items-center gap-1 whitespace-nowrap sm:flex sm:gap-2">
            <NavLink to="/menu" className={linkClass}>
              {t("nav.menu")}
            </NavLink>
            <a
              href="/#visit"
              onClick={go("visit")}
              className="rounded-full px-3.5 py-2 text-sm font-bold tracking-tight text-night/85 transition-colors duration-150 hover:bg-blush/80 hover:text-cabin sm:px-4 sm:text-[15px]"
            >
              {t("nav.find_us")}
            </a>
            <NavLink to="/track-order" className={linkClass}>
              {t("nav.track_order")}
            </NavLink>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen(open => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="relative grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-cabin/15 bg-blush/70 text-night transition-colors duration-150 hover:bg-rose/75 hover:text-cabin sm:hidden"
          >
            <LuMenu
              className={`h-5 w-5 transition-all duration-200 ${
                menuOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"
              }`}
              aria-hidden="true"
            />
            <LuX
              className={`absolute h-5 w-5 transition-all duration-200 ${
                menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"
              }`}
              aria-hidden="true"
            />
          </button>

          <div className="border-l border-cabin/12 pl-2.5 sm:ml-1 sm:pl-3.5">
            <button
              type="button"
              onClick={openCart}
              aria-label={itemCount > 0 ? t("nav.bag_count", { count: itemCount }) : t("nav.bag")}
              className="relative grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-pill text-night shadow-[0_2px_0_var(--color-sns-pill-dark)] transition duration-150 hover:-translate-y-px active:translate-y-px active:shadow-[0_1px_0_var(--color-sns-pill-dark)]"
            >
              <LuShoppingBag className="h-5 w-5" aria-hidden="true" />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-cabin px-1 text-[11px] font-bold text-white ring-2 ring-milk">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Smooth mobile dropdown */}
      <div
        id="mobile-nav-menu"
        aria-hidden={!menuOpen}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:hidden ${
          menuOpen
            ? "pointer-events-auto grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <nav
            aria-label="Mobile"
            className="wrap flex flex-col gap-1 border-t border-cabin/10 py-3"
          >
            <NavLink
              to="/menu"
              tabIndex={menuOpen ? undefined : -1}
              onClick={() => setMenuOpen(false)}
              className={mobileLinkClass}
            >
              {t("nav.menu")}
            </NavLink>
            <a
              href="/#visit"
              tabIndex={menuOpen ? undefined : -1}
              onClick={go("visit")}
              className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-base font-bold tracking-tight text-night/90 transition-colors duration-150 hover:bg-blush/80 hover:text-cabin"
            >
              {t("nav.find_us")}
            </a>
            <NavLink
              to="/track-order"
              tabIndex={menuOpen ? undefined : -1}
              onClick={() => setMenuOpen(false)}
              className={mobileLinkClass}
            >
              {t("nav.track_order")}
            </NavLink>
          </nav>
        </div>
      </div>
    </header>
  );
}
