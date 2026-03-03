import { LuPhoneCall, LuUtensilsCrossed } from "react-icons/lu";
import { Restaurant_Phone } from "../../utils/constants";

const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "menu", label: "Menu" },
  { id: "gallery", label: "Gallery" },
  { id: "contact", label: "Contact" },
];

export default function Navbar({ navigateToSection }) {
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
          {navItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToSection(item.id)}
              className={
                "cursor-pointer text-lg font-semibold tracking-wide transition-colors duration-200 text-(--color-text-main) hover:text-(--color-text-highlight)"
              }
            >
              <span className="inline-flex items-center gap-1">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="hidden items-center gap-7 xl:flex">
          <button
            type="button"
            onClick={() => navigateToSection("reservation")}
            className="cursor-pointer rounded-2xl bg-(--color-highlight) px-10 py-4 text-lg font-semibold text-(--color-background) shadow-[0_12px_25px_rgba(87,16,32,0.25)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_30px_rgba(87,16,32,0.32)]"
          >
            Reserve a Table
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
            Reserve a Table
          </button>
        </div>
      </div>

      <div className="border-t border-black/5 px-3 pb-3 pt-2 lg:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateToSection(item.id)}
              className={
                "cursor-pointer text-sm font-semibold tracking-wide text-(--color-text-main)"
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
