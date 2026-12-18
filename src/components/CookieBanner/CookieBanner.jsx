import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuX } from "react-icons/lu";

/** Asks before any analytics run. Closing the banner counts as declining. */
export default function CookieBanner({ onChoose }) {
  const { t } = useTranslation();

  return (
    <section
      aria-label={t("cookie_banner.title")}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-75 mx-auto flex max-w-xl flex-col gap-3 rounded-2xl border border-night/15 bg-card p-4 pr-11 text-night shadow-[0_12px_36px_rgba(38,16,27,0.25)] sm:flex-row sm:items-center sm:gap-5"
    >
      <p className="m-0 flex-1 text-sm leading-snug">
        {t("cookie_banner.body")}{" "}
        <Link to="/privacy-policy" className="font-semibold underline underline-offset-3">
          {t("nav.privacy")}
        </Link>
      </p>
      <button
        type="button"
        onClick={() => onChoose("accepted")}
        className="min-h-11 shrink-0 cursor-pointer rounded-full bg-cabin px-7 text-sm font-bold text-milk transition-colors hover:bg-cabin-dark"
      >
        {t("cookie_banner.accept")}
      </button>
      <button
        type="button"
        onClick={() => onChoose("declined")}
        aria-label={t("cookie_banner.decline")}
        className="absolute right-1 top-1 flex h-8 w-8 cursor-pointer items-center justify-center text-muted transition-colors hover:text-night"
      >
        <LuX className="h-4 w-4" aria-hidden="true" />
      </button>
    </section>
  );
}
