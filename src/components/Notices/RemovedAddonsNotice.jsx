import { LuCircleAlert, LuX } from "react-icons/lu";
import { useCart } from "../../context/CartContext";
import { useTranslation } from "../../translations/en";

/**
 * Says which extras came off the bag because the menu no longer offers them (switched off by
 * staff, or no longer allowed on that item), so the guest checks the bag before paying.
 */
export default function RemovedAddonsNotice({ className = "" }) {
  const { t } = useTranslation();
  const { removedAddonTitles = [], dismissRemovedAddons } = useCart();
  if (!removedAddonTitles.length) return null;

  return (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 ${className}`}
    >
      <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
      <p className="m-0 flex-1 font-medium leading-relaxed">
        {t("cart.addons_removed", {
          names: removedAddonTitles.join(", "),
          defaultValue:
            "Some extras are no longer available and were taken off your bag: {{names}}. Please check your bag before paying.",
        })}
      </p>
      <button
        type="button"
        onClick={dismissRemovedAddons}
        aria-label={t("cart.dismiss", { defaultValue: "Dismiss" })}
        className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-amber-700 transition hover:bg-amber-500/15"
      >
        <LuX className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
