import { useTranslation } from "react-i18next";
import { LuClock3 } from "react-icons/lu";
import { STORE_HOURS } from "../../config/storeHours";

/** Says that ordering is closed (outside hours) or paused by staff. */
export default function ClosedNotice({ reason = "closed", className = "" }) {
  const { t } = useTranslation();
  const isPaused = reason === "paused";

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm leading-snug text-red-800 ${className}`}
    >
      <LuClock3 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="m-0">
        {isPaused ? (
          <>
            <strong className="font-bold">
              {t("notices.paused_title", {
                defaultValue: "We're not taking online orders right now.",
              })}
            </strong>{" "}
            {t("notices.paused_body", {
              defaultValue:
                "Online ordering is temporarily paused. Please check back shortly or order at the window.",
            })}
          </>
        ) : (
          <>
            <strong className="font-bold">{t("notices.closed_title")}</strong>{" "}
            {t("notices.closed_body", { open: STORE_HOURS.open, close: STORE_HOURS.close })}
          </>
        )}
      </p>
    </div>
  );
}
