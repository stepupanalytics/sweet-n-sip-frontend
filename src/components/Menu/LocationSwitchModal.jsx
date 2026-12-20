import { useEffect, useRef } from "react";
import { useTranslation } from "../../translations/en";
import { LuCircleAlert, LuMapPin, LuX } from "react-icons/lu";

export default function LocationSwitchModal({
  isOpen,
  currentLocation,
  targetLocation,
  onConfirm,
  onCancel,
}) {
  const { t } = useTranslation();
  const modalRef = useRef(null);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onCancel();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onCancel]);

  // Lock body scroll when open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen || !targetLocation) return null;

  const currentName =
    currentLocation?.name || t("location.selected_location", { defaultValue: "Current Location" });
  const targetName = targetLocation?.name || "New Location";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-switch-title"
      aria-describedby="location-switch-desc"
      className="fixed inset-0 z-100 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={onCancel}
        className="fixed inset-0 bg-(--color-text-main)/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Card */}
      <div
        ref={modalRef}
        className="relative z-10 w-full max-w-md rounded-3xl border border-(--color-highlight)/20 bg-(--color-background) p-6 text-center shadow-[0_24px_48px_rgba(176,18,79,0.24)] backdrop-blur-md sm:p-8"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onCancel}
          aria-label={t("location.cancel", { defaultValue: "Cancel" })}
          className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-(--color-text-main)/60 transition hover:bg-(--color-highlight)/10 hover:text-(--color-highlight)"
        >
          <LuX className="h-5 w-5" />
        </button>

        {/* Warning Icon */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
          <LuCircleAlert className="h-8 w-8" />
        </div>

        {/* Title */}
        <h3
          id="location-switch-title"
          className="text-xl font-bold text-(--color-text-main) sm:text-2xl"
        >
          {t("location.switch_modal_title", {
            defaultValue: "Switch Restaurant Location?",
          })}
        </h3>

        {/* Description */}
        <p
          id="location-switch-desc"
          className="mt-3 text-sm leading-relaxed text-(--color-text-main)/80"
        >
          {t("location.switch_modal_desc", {
            currentLocation: currentName,
            newLocation: targetName,
            defaultValue: `Your cart contains items from ${currentName}. Switching to ${targetName} will clear your cart because menu items and availability are specific to each location.`,
          })}
        </p>

        {/* Location Transition Preview Badge */}
        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-(--color-highlight)/12 bg-(--color-component-background)/40 px-3 py-2 text-xs font-semibold text-(--color-text-main)">
          <LuMapPin className="h-3.5 w-3.5 text-(--color-highlight)" />
          <span className="line-through opacity-70">{currentName}</span>
          <span className="text-(--color-highlight)">âž”</span>
          <span className="font-bold text-(--color-highlight)">{targetName}</span>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:gap-3">
          <button
            type="button"
            id="location-switch-cancel-btn"
            onClick={onCancel}
            className="flex-1 cursor-pointer rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-4 py-3 text-sm font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/50"
          >
            {t("location.cancel", { defaultValue: "Keep Current Location" })}
          </button>
          <button
            type="button"
            id="location-switch-confirm-btn"
            onClick={onConfirm}
            className="flex-1 cursor-pointer rounded-2xl bg-(--color-highlight) px-4 py-3 text-sm font-bold text-(--color-background) shadow-[0_8px_20px_rgba(176,18,79,0.25)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(176,18,79,0.32)]"
          >
            {t("location.switch_confirm", { defaultValue: "Switch & Clear Cart" })}
          </button>
        </div>
      </div>
    </div>
  );
}
