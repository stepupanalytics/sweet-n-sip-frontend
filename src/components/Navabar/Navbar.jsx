import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuShoppingBag } from "react-icons/lu";
import { useCart } from "../../context/CartContext";
import { Restaurant_Name } from "../../utils/constants";

const linkClass = ({ isActive }) =>
  `rounded-full px-2.5 py-2 hover:text-cabin ${isActive ? "text-cabin" : ""}`;

export default function Navbar({ navigateToSection }) {
  const { t } = useTranslation();
  const { itemCount, openCart } = useCart();

  const go = id => event => {
    event.preventDefault();
    navigateToSection?.(id);
  };

  return (
    <header id="navbar" className="fixed inset-x-0 top-0 z-50 border-b border-cabin/10 bg-milk">
      <div className="wrap flex h-16 items-center gap-3">
        <Link to="/" onClick={go("home")} className="flex items-center gap-2.5" aria-label={`${Restaurant_Name} home`}>
          <img src="/sns/logo.webp" alt="" width="38" height="38" className="h-[38px] w-[38px] rounded-full" />
          <span className="sign-type text-[1.65rem] text-night">
            Sweet<span className="text-cabin">&rsquo;N&rsquo;</span>Sip
          </span>
        </Link>

        <nav aria-label="Main" className="ml-auto flex items-center whitespace-nowrap text-[15px] font-bold text-night">
          <NavLink to="/menu" className={linkClass}>
            {t("nav.menu")}
          </NavLink>
          <a href="/#visit" onClick={go("visit")} className="hidden rounded-full px-2.5 py-2 hover:text-cabin min-[400px]:block">
            {t("nav.find_us")}
          </a>
          <NavLink to="/track-order" className={state => `hidden sm:block ${linkClass(state)}`}>
            {t("nav.track_order")}
          </NavLink>
          <button
            type="button"
            onClick={openCart}
            aria-label={itemCount > 0 ? t("nav.bag_count", { count: itemCount }) : t("nav.bag")}
            className="relative ml-1.5 grid h-11 w-11 cursor-pointer place-items-center rounded-full bg-pill text-night shadow-[0_2px_0_var(--color-sns-pill-dark)]"
          >
            <LuShoppingBag className="h-5 w-5" aria-hidden="true" />
            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-cabin px-1 text-[11px] font-bold text-white">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
