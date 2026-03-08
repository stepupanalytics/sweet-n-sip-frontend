import { LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import {
  Restaurant_Address,
  Restaurant_Email,
  Restaurant_KVK,
  Restaurant_Name,
  Restaurant_Phone,
} from "../../utils/constants";

export default function Contact() {
  const { t } = useTranslation();
  const displayRestaurantName = Restaurant_Name.replace(/\b\w/g, char => char.toUpperCase());
  const contactDetails = [
    {
      id: "address",
      label: t("contactSection.details.address"),
      value: Restaurant_Address,
      icon: <LuMapPin size={19} className="shrink-0 text-(--color-text-highlight)" />,
      href: null,
    },
    {
      id: "email",
      label: t("contactSection.details.email"),
      value: Restaurant_Email,
      icon: <LuMail size={19} className="shrink-0 text-(--color-text-highlight)" />,
      href: `mailto:${Restaurant_Email}`,
    },
    {
      id: "phone",
      label: t("contactSection.details.phone"),
      value: Restaurant_Phone,
      icon: <LuPhone size={19} className="shrink-0 text-(--color-text-highlight)" />,
      href: `tel:${Restaurant_Phone}`,
    },
  ];

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-(--color-background) px-4 py-16 sm:px-6 lg:px-10"
    >
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <div className="absolute -left-20 top-8 h-48 w-48 rounded-full bg-(--color-text-highlight)/25 blur-3xl" />
        <div className="absolute -right-20 bottom-16 h-56 w-56 rounded-full bg-(--color-highlight)/20 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 sm:gap-10">
        <div className="rounded-4xl border border-(--color-highlight)/15 bg-white/60 px-5 py-9 shadow-[0_20px_40px_rgba(87,16,32,0.12)] backdrop-blur-sm sm:px-8 sm:py-11 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-(--color-text-highlight) sm:text-base">
              {t("contactSection.kvkLabel")} {Restaurant_KVK}
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
              {displayRestaurantName}
            </h2>
          </div>

          <div className="mt-10 rounded-2xl border border-(--color-highlight)/10 bg-(--color-background)/55 px-5 py-6 sm:px-7">
            <div className="grid gap-6 lg:grid-cols-3 lg:gap-0">
              {contactDetails.map((detail, index) => (
                <div
                  key={detail.id}
                  className={
                    index === 0
                      ? ""
                      : "border-t border-(--color-highlight)/15 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
                  }
                >
                  <p className="text-xl font-semibold text-(--color-text-main)">{detail.label}</p>
                  {detail.href ? (
                    <a
                      href={detail.href}
                      className="mt-3 inline-flex items-center gap-2.5 text-base text-(--color-text-main)/85 transition-colors duration-200 hover:text-(--color-highlight)"
                    >
                      {detail.icon}
                      <span className="leading-relaxed">{detail.value}</span>
                    </a>
                  ) : (
                    <p className="mt-3 inline-flex items-center gap-2.5 text-base text-(--color-text-main)/85">
                      {detail.icon}
                      <span className="leading-relaxed">{detail.value}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-(--color-component-background) p-2.5 shadow-[0_20px_40px_rgba(87,16,32,0.16)] sm:p-3">
          <iframe
            title={t("contactSection.mapTitle")}
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d137.82290104865834!2d4.929039401515451!3d52.35612633653054!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47c6098a82590613%3A0xa353d9cde7b7f0f6!2zQmVscWVlcyBSZXN0YXVyYW50ICYgQ2FmZSDigJQg2YXYt9i52YUg2YjZg9in2YHZitmHINio2YTZgtmK2LM!5e1!3m2!1sen!2sin!4v1772705716230!5m2!1sen!2sin"
            className="h-80 w-full rounded-[1.4rem] border-0 sm:h-100 lg:h-120"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
