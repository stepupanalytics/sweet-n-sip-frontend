import { useTranslation } from "react-i18next";
import { LuClock3 } from "react-icons/lu";
import { STORE_HOURS } from "../../config/storeHours";

/** Says that ordering is closed, and when it opens. */
export default function ClosedNotice({ className = "" }) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm leading-snug text-red-800 ${className}`}
    >
      <LuClock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="m-0">
        <strong className="font-bold">{t("notices.closed_title")}</strong>{" "}
        {t("notices.closed_body", { open: STORE_HOURS.open, close: STORE_HOURS.close })}
      </p>
    </div>
  );
}
