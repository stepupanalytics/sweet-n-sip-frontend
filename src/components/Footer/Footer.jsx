import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Instagram_Url, Restaurant_Address, Restaurant_Name } from "../../utils/constants";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-rose pb-24 text-night md:pb-0">
      <div className="wrap grid gap-6 py-10">
        <div className="flex items-center gap-3">
          <img src="/sns/logo.webp" alt="" width="48" height="48" className="h-12 w-12 rounded-full" />
          <p className="sign-type m-0 text-3xl">
            Sweet<span className="text-cabin">&rsquo;N&rsquo;</span>Sip
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-bold">
          <Link to="/menu" className="hover:text-cabin">{t("nav.menu")}</Link>
          <Link to="/track-order" className="hover:text-cabin">{t("nav.track_order")}</Link>
          <a href={Instagram_Url} target="_blank" rel="noreferrer" className="hover:text-cabin">Instagram</a>
          <Link to="/privacy-policy" className="hover:text-cabin">{t("nav.privacy")}</Link>
        </nav>

        <p className="my-0 text-sm text-night">
          © {new Date().getFullYear()} {Restaurant_Name}. {Restaurant_Address}.
        </p>
      </div>
    </footer>
  );
}
