import { LuFacebook, LuInstagram, LuMail, LuMapPin, LuPhone, LuTwitter } from "react-icons/lu";
import { TbBrandTiktok } from "react-icons/tb";
import {
  Facebook_Url,
  Instagram_Url,
  navSections,
  Restaurant_Address,
  Restaurant_Email,
  Restaurant_Name,
  Restaurant_Phone,
  Tiktok_Url,
  Twitter_Url,
} from "../../utils/constants";
import { useTranslation } from "react-i18next";

const socialLinks = [
  { label: "Instagram", href: Instagram_Url, icon: <LuInstagram size={20} /> },
  { label: "Tiktok", href: Tiktok_Url, icon: <TbBrandTiktok size={20} /> },
  { label: "Facebook", href: Facebook_Url, icon: <LuFacebook size={20} /> },
  { label: "Twitter", href: Twitter_Url, icon: <LuTwitter size={20} /> },
];

export default function Footer({ navigateToSection }) {
  const { t } = useTranslation();
  const currYear = new Date().getFullYear();
  const handleNavigate = (event, id) => {
    if (!navigateToSection) return;
    event.preventDefault();
    navigateToSection(id);
  };

  return (
    <footer
      id="footer"
      className="relative overflow-hidden bg-[url('/bg-footer-vertical.png')] sm:bg-[url('/bg-footer-horizontal.png')] bg-cover bg-center sm:bg-bottom-right text-(--color-background)"
    >
      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-6 pt-14 sm:px-6 lg:px-10 lg:pt-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="space-y-5">
            <a
              href="/#home"
              onClick={event => handleNavigate(event, "home")}
              className="inline-flex items-center gap-4"
              aria-label="Go to home"
            >
              <img
                src="/belqees-logo.png"
                alt="Belqees logo"
                className="h-16 w-16 rounded-full border-2 border-white/55 object-cover shadow-[0_10px_26px_rgba(0,0,0,0.3)]"
              />
              <span className="text-xl font-semibold tracking-wide capitalize">
                {Restaurant_Name}
              </span>
            </a>

            <div className="space-y-3 text-sm text-(--color-background)/90 sm:text-base">
              <a
                href={`/#contact`}
                onClick={event => handleNavigate(event, "contact")}
                className="flex items-center gap-3 transition-colors duration-200 hover:text-(--color-text-highlight)"
              >
                <LuMapPin size={18} className="mt-0.5 shrink-0 text-(--color-text-highlight)" />
                {Restaurant_Address}
              </a>
              <a
                href={`mailto:${Restaurant_Email}`}
                className="flex items-center gap-3 transition-colors duration-200 hover:text-(--color-text-highlight)"
              >
                <LuMail size={18} className="shrink-0 text-(--color-text-highlight)" />
                {Restaurant_Email}
              </a>
              <a
                href={`tel:${Restaurant_Phone}`}
                className="flex items-center gap-3 transition-colors duration-200 hover:text-(--color-text-highlight)"
              >
                <LuPhone size={18} className="shrink-0 text-(--color-text-highlight)" />
                {Restaurant_Phone}
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold tracking-wide text-(--color-text-highlight)">
              {t("footer.navigation")}
            </h3>
            <div className="mt-4 flex flex-col gap-2.5">
              {navSections.map(section => (
                <a
                  key={section}
                  href={`/#${section}`}
                  onClick={event => handleNavigate(event, section)}
                  className="w-fit text-sm font-medium tracking-wide text-(--color-background)/90 transition-colors duration-200 hover:text-(--color-text-highlight) sm:text-base"
                >
                  {t(`navbar.${section}`)}
                </a>
              ))}
              <a
                key={"privacy-policy"}
                href={`/privacy-policy`}
                className="w-fit text-sm font-medium tracking-wide text-(--color-background)/90 transition-colors duration-200 hover:text-(--color-text-highlight) sm:text-base"
              >
                {t(`privacy-policy.title`)}
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold tracking-wide text-(--color-text-highlight)">
              {t("footer.followUs")}
            </h3>
            <div className="mt-4 flex items-center gap-3">
              {socialLinks.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-white/10 text-(--color-background) backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-(--color-text-highlight) hover:bg-(--color-text-highlight) hover:text-(--color-highlight)"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="h-px w-full bg-white/20" />

        <p className="text-center text-xs tracking-wide text-(--color-background)/85 sm:text-sm">
          <a
            href="https://stepupanalytics.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-pointer"
          >
            {t("footer.developedBy", { currYear })}
          </a>
        </p>
      </div>
    </footer>
  );
}
