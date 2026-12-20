import { useState } from "react";
import { useTranslation } from "../../translations/en";
import { LuSearch, LuMail, LuLoaderCircle, LuCircleAlert } from "react-icons/lu";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function OrderLookupForm({ onLookup, isLoading, error, defaultEmail = "" }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState(defaultEmail);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = e => {
    if (e && e.preventDefault) e.preventDefault();

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setValidationError(
        t("trackOrder.emailRequired", {
          defaultValue: "Please enter the email address used at checkout.",
        })
      );
      return;
    }

    if (trimmed.length > 254 || !EMAIL_REGEX.test(trimmed)) {
      setValidationError(
        t("trackOrder.emailInvalid", {
          defaultValue: "Enter a valid email address.",
        })
      );
      return;
    }

    setValidationError("");
    onLookup(trimmed);
  };

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-6 shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-(--color-highlight)/10 text-(--color-highlight) shadow-xs">
            <LuSearch className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-(--color-text-main) sm:text-2xl">
            {t("trackOrder.lookupTitle", { defaultValue: "Find Your Order" })}
          </h2>
          <p className="mt-1.5 text-xs text-(--color-text-main)/75 sm:text-sm">
            {t("trackOrder.lookupSubtitle", {
              defaultValue:
                "Enter the email address you used at checkout to view your orders from the last 24 hours.",
            })}
          </p>
        </div>

        {(validationError || error) && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/10 p-3 text-xs text-red-800 shadow-xs"
          >
            <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <p className="m-0 leading-relaxed font-medium">{validationError || error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="order-search-input"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-(--color-text-main)/70"
            >
              {t("trackOrder.emailLabel", { defaultValue: "Email Address" })}
            </label>
            <div className="relative">
              <LuMail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-main)/45" />
              <input
                id="order-search-input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value);
                  setValidationError("");
                }}
                placeholder={t("trackOrder.emailPlaceholder", {
                  defaultValue: "e.g. sam.taylor@example.com",
                })}
                className="w-full rounded-2xl border border-(--color-highlight)/20 bg-(--color-component-background)/30 py-3.5 pl-11 pr-4 text-sm text-(--color-text-main) placeholder:text-(--color-text-main)/40 outline-none transition duration-200 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
              />
            </div>
          </div>

          <button
            id="track-order-submit-btn"
            type="submit"
            disabled={isLoading}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) py-3.5 text-sm sm:text-base font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
          >
            {isLoading ? (
              <>
                <LuLoaderCircle className="h-5 w-5 animate-spin" />
                <span>{t("trackOrder.searching", { defaultValue: "Searching..." })}</span>
              </>
            ) : (
              <>
                <LuSearch className="h-5 w-5" />
                <span>{t("trackOrder.searchBtn", { defaultValue: "Track Order" })}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
