import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const BUTTON_CLASS =
  "min-h-11 flex-1 cursor-pointer rounded-full border-2 border-night bg-milk px-5 text-sm font-bold text-night transition-colors hover:bg-yolk sm:flex-none";

/** Asks before any analytics run. Both choices look the same, so neither is pushed. */
export default function CookieBanner({ onChoose }) {
  const { t } = useTranslation();

  return (
    <section
      aria-label={t("cookie_banner.title")}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-75 mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-night/15 bg-card p-4 text-night shadow-[0_12px_36px_rgba(38,16,27,0.25)] sm:flex-row sm:items-center sm:gap-5"
    >
      <p className="m-0 flex-1 text-sm leading-snug">
        <strong className="font-extrabold">{t("cookie_banner.title")}</strong>{" "}
        {t("cookie_banner.body")}{" "}
        <Link to="/privacy-policy" className="font-semibold underline underline-offset-3">
          {t("nav.privacy")}
        </Link>
      </p>
      <div className="flex shrink-0 gap-2.5">
        <button type="button" onClick={() => onChoose("declined")} className={BUTTON_CLASS}>
          {t("cookie_banner.decline")}
        </button>
        <button type="button" onClick={() => onChoose("accepted")} className={BUTTON_CLASS}>
          {t("cookie_banner.accept")}
        </button>
      </div>
    </section>
  );
}
