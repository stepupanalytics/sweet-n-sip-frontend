import { Link } from "react-router-dom";
import { useTranslation } from "../../translations/en";
import { Instagram_Url, Restaurant_Address } from "../../utils/constants";

export default function Footer({ onOpenCookieSettings }) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-rose pb-24 text-night md:pb-0">
      <div className="wrap py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="shrink-0 overflow-hidden rounded-full">
              <img
                src="/sns/logo.webp"
                alt=""
                width="92"
                height="92"
                className="h-[88px] w-[88px] scale-[1.12] rounded-full object-contain sm:h-[92px] sm:w-[92px]"
              />
            </div>
            <div>
              <p className="sign-type m-0 text-3xl text-night">
                Sweet<span className="text-cabin">&rsquo;N&rsquo;</span>Sip
              </p>
              <p className="m-0 mt-1 text-xs text-night/75 sm:text-sm">{Restaurant_Address}</p>
            </div>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-bold"
          >
            <Link to="/menu" className="transition-colors hover:text-cabin">
              {t("nav.menu")}
            </Link>
            <Link to="/track-order" className="transition-colors hover:text-cabin">
              {t("nav.track_order")}
            </Link>
            <a
              href={Instagram_Url}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-cabin"
            >
              Instagram
            </a>
            <Link to="/privacy-policy" className="transition-colors hover:text-cabin">
              {t("nav.privacy")}
            </Link>
            <button
              type="button"
              onClick={onOpenCookieSettings}
              className="cursor-pointer font-bold transition-colors hover:text-cabin"
            >
              {t("cookie_banner.settings")}
            </button>
          </nav>
        </div>

        <div className="mt-8 border-t border-night/12 pt-5 text-center text-xs text-night/80 sm:text-sm">
          <p className="m-0">
            Website Design and Developed By{" "}
            <a
              href="https://stepupanalytics.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline decoration-night/30 underline-offset-3 transition-colors hover:text-cabin"
            >
              StepUp Analytics
            </a>{" "}
            Â© {year}, all rights reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
