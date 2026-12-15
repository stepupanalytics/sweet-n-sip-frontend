import { useTranslation } from "react-i18next";
import { LuCar } from "react-icons/lu";

/** Tells customers who aren't parked at the shop that they must collect their order. */
export default function PickupNotice({ className = "" }) {
  const { t } = useTranslation();

  return (
    <div
      role="note"
      className={`flex items-start justify-center gap-2.5 bg-yolk px-4 py-3 text-sm leading-snug text-night sm:text-base ${className}`}
    >
      <LuCar className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="m-0">
        <strong className="font-extrabold">{t("notices.pickup_title")}</strong>{" "}
        {t("notices.pickup_body")}
      </p>
    </div>
  );
}
