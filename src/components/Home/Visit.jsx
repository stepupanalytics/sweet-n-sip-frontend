import { useTranslation } from "../../translations/en";
import {
  Restaurant_Address_Lines,
  Restaurant_Maps_Url,
} from "../../utils/constants";

// The home page's one colour band: the deep raspberry of the cabin walls.
export default function Visit() {
  const { t } = useTranslation();

  return (
    <section id="visit" aria-labelledby="visit-title" className="on-dark bg-cabin-dark py-14 text-white md:flex md:h-svh md:items-center md:py-0 md:pt-24">
      <div className="wrap grid gap-10 md:grid-cols-2 md:items-start md:gap-6">
        <div>
          <h2 id="visit-title" className="sign-type m-0 text-[clamp(3rem,13vw,5.5rem)]">
            {t("home.visit.title")}
          </h2>
          <p className="m-0 mt-5 max-w-[38ch] text-[17px] leading-normal text-white md:text-lg">
            {t("home.visit.body")}
          </p>

          <dl className="m-0 mt-8 grid gap-5 sm:grid-cols-3 sm:gap-8">
            <div>
              <dt className="text-sm font-semibold text-white">{t("home.visit.hours_label")}</dt>
              <dd className="m-0 mt-1 text-xl font-extrabold">{t("home.visit.hours")}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-white">{t("home.visit.address_label")}</dt>
              <dd className="m-0 mt-1 text-xl font-extrabold leading-snug">
                {Restaurant_Address_Lines.map(line => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-white">{t("home.visit.parking_label")}</dt>
              <dd className="m-0 mt-1 text-xl font-extrabold">{t("home.visit.parking")}</dd>
            </div>
          </dl>

          <a href={Restaurant_Maps_Url} target="_blank" rel="noreferrer" className="btn mt-9 w-full sm:w-auto">
            {t("home.visit.cta")}
          </a>
        </div>

        <video
          className="aspect-[4/5] w-full object-cover md:aspect-auto md:h-[calc(100svh-10rem)]"
          src="/sns/night.mp4"
          poster="/sns/neon-cabin.webp"
          muted
          loop
          autoPlay
          playsInline
          preload="none"
          aria-label={t("home.visit.video_alt")}
        />
      </div>

    </section>
  );
}
