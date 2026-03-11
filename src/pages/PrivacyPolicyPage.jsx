import React from "react";
import { useTranslation } from "react-i18next";
import {
  Restaurant_Address,
  Restaurant_Email,
  Restaurant_KVK,
  Restaurant_Name,
  Restaurant_Phone,
} from "../utils/constants";

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();
  const displayRestaurantName = Restaurant_Name.replace(/\b\w/g, char => char.toUpperCase());
  const personalDataItems = t("privacy-policy.sections.personalData.items", {
    returnObjects: true,
  });
  const personalDataList = Array.isArray(personalDataItems) ? personalDataItems : [];

  return (
    <main className="relative isolate overflow-hidden bg-(--color-background) py-12 text-(--color-text-main) sm:py-14 lg:py-16">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_18%,rgba(234,140,37,0.12),transparent_32%),radial-gradient(circle_at_88%_78%,rgba(87,16,32,0.12),transparent_42%)]" />
        <div className="absolute inset-x-0 top-0 h-80 bg-linear-to-b from-(--color-component-background)/45 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-(--color-highlight)/14 pb-8 text-center sm:pb-10">
          <p className="inline-flex rounded-full border border-(--color-highlight)/18 bg-(--color-background)/75 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-(--color-highlight)">
            {t("privacy-policy.badge")}
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
            {t("privacy-policy.title")}
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-relaxed text-(--color-text-main)/78 sm:text-base">
            {t("privacy-policy.intro", { restaurantName: displayRestaurantName })}
          </p>
        </header>

        <div className="mt-10 rounded-4xl border border-(--color-highlight)/10 bg-(--color-background)/78 px-6 py-8 shadow-[0_18px_40px_rgba(87,16,32,0.08)] backdrop-blur-[2px] sm:px-8 sm:py-10 lg:px-12">
          <div className="grid gap-3 border-b border-(--color-highlight)/12 pb-8 text-sm text-(--color-text-main)/78 sm:grid-cols-2 sm:text-base">
            <p>
              <span className="font-semibold text-(--color-text-main)">
                {t("privacy-policy.labels.restaurant")}:
              </span>{" "}
              {displayRestaurantName}
            </p>
            <p>
              <span className="font-semibold text-(--color-text-main)">
                {t("privacy-policy.labels.kvk")}:
              </span>{" "}
              {Restaurant_KVK}
            </p>
            <p>
              <span className="font-semibold text-(--color-text-main)">
                {t("privacy-policy.labels.address")}:
              </span>{" "}
              {Restaurant_Address}
            </p>
            <p>
              <span className="font-semibold text-(--color-text-main)">
                {t("privacy-policy.labels.phone")}:
              </span>{" "}
              {Restaurant_Phone}
            </p>
            <p className="sm:col-span-2">
              <span className="font-semibold text-(--color-text-main)">
                {t("privacy-policy.labels.email")}:
              </span>{" "}
              <a
                href={`mailto:${Restaurant_Email}`}
                className="font-semibold text-(--color-highlight) underline decoration-(--color-highlight)/35 underline-offset-3"
              >
                {Restaurant_Email}
              </a>
            </p>
          </div>

          <div className="mt-8 space-y-8">
            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.controller.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.controller.body", {
                  restaurantName: displayRestaurantName,
                })}
              </p>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.personalData.title")}
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {personalDataList.map(item => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.purposes.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.purposes.body")}
              </p>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.retention.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.retention.body")}
              </p>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.sharing.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.sharing.body", {
                  restaurantName: displayRestaurantName,
                })}
              </p>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.transfers.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.transfers.body")}
              </p>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.rights.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.rights.body")}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.rights.contactPrefix")}{" "}
                <a
                  href={`mailto:${Restaurant_Email}`}
                  className="font-semibold text-(--color-highlight) underline decoration-(--color-highlight)/35 underline-offset-3"
                >
                  {Restaurant_Email}
                </a>
                {t("privacy-policy.sections.rights.contactSuffix")}
              </p>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.cookies.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.cookies.body")}
              </p>
            </section>

            <section className="border-b border-(--color-highlight)/10 pb-8 last:border-b-0 last:pb-0">
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.security.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.security.body")}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t("privacy-policy.sections.changes.title")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-(--color-text-main)/82 sm:text-base">
                {t("privacy-policy.sections.changes.body")}
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
