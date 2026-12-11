import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getOpenStatus } from "../../utils/storeHours";

export default function Hero() {
  const { t } = useTranslation();
  const [status, setStatus] = useState(() => getOpenStatus());

  useEffect(() => {
    const id = setInterval(() => setStatus(getOpenStatus()), 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="home" className="bg-milk pt-16 md:h-svh">
      <div className="wrap grid gap-8 pb-12 pt-6 md:h-full md:grid-cols-2 md:items-start md:gap-6 md:py-10">
        <div className="hero-text">
          <p className="m-0 inline-flex items-center gap-2 text-[15px] font-bold text-night">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${status.isOpen ? "bg-[#16a35e]" : "bg-cabin"}`}
            />
            {status.isOpen ? t("home.hero.open_now") : t("home.hero.opens_at")}
          </p>

          <h1 className="sign-type sign-on m-0 mt-4 text-[clamp(3.6rem,17vw,5.5rem)] text-night md:text-[min(9.5vw,15svh)]">
            {t("home.hero.title")}
          </h1>

          <p className="m-0 mt-5 max-w-[34ch] text-[17px] leading-normal text-night md:mt-6 md:text-xl">
            {t("home.hero.body")}
          </p>
          <Link to="/menu" className="btn mt-6 w-full px-8 text-[17px] sm:w-auto">
            {t("home.hero.cta")}
          </Link>
        </div>

        <div className="aspect-[4/3] overflow-hidden bg-rose md:aspect-auto md:h-full">
          <img
            src="/sns/brownie.webp"
            alt={t("home.hero.photo_alt")}
            width="900"
            height="1125"
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </section>
  );
}
