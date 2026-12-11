import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuSearch, LuHash, LuMail, LuPhone, LuLoaderCircle, LuCircleAlert } from "react-icons/lu";

export default function OrderLookupForm({ onLookup, isLoading, error }) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("order_id"); // "order_id" | "email" | "phone"
  const [searchValue, setSearchValue] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleTabChange = tab => {
    setActiveTab(tab);
    setValidationError("");
  };

  const handleSubmit = e => {
    if (e && e.preventDefault) e.preventDefault();

    const trimmed = searchValue.trim();
    if (!trimmed) {
      setValidationError(
        t("trackOrder.validationEmpty", {
          defaultValue: "Please enter an Order ID, Email address, or Phone number.",
        })
      );
      return;
    }

    setValidationError("");

    // Prepare payload based on active tab
    const payload = {};
    if (activeTab === "order_id") {
      // If user typed "#1024", normalize to "1024" or clean string
      payload.order_id = trimmed.replace(/^#/, "");
    } else if (activeTab === "email") {
      payload.email = trimmed;
      payload.status = "active";
    } else if (activeTab === "phone") {
      payload.phone = trimmed;
      payload.status = "active";
    }

    onLookup(payload, activeTab);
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
                "Enter your Order ID, Email address, or Phone number to check the status of your order.",
            })}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="mb-5 flex rounded-2xl border border-(--color-highlight)/12 bg-(--color-component-background)/35 p-1 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => handleTabChange("order_id")}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-semibold transition duration-200 ${
              activeTab === "order_id"
                ? "bg-(--color-highlight) text-(--color-background) shadow-[0_4px_12px_rgba(20,26,68,0.18)]"
                : "text-(--color-text-main)/75 hover:text-(--color-highlight)"
            }`}
          >
            <LuHash className="h-3.5 w-3.5" />
            <span>{t("trackOrder.tabOrderId", { defaultValue: "Order ID" })}</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("email")}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-semibold transition duration-200 ${
              activeTab === "email"
                ? "bg-(--color-highlight) text-(--color-background) shadow-[0_4px_12px_rgba(20,26,68,0.18)]"
                : "text-(--color-text-main)/75 hover:text-(--color-highlight)"
            }`}
          >
            <LuMail className="h-3.5 w-3.5" />
            <span>{t("trackOrder.tabEmail", { defaultValue: "Email" })}</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("phone")}
            className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2.5 font-semibold transition duration-200 ${
              activeTab === "phone"
                ? "bg-(--color-highlight) text-(--color-background) shadow-[0_4px_12px_rgba(20,26,68,0.18)]"
                : "text-(--color-text-main)/75 hover:text-(--color-highlight)"
            }`}
          >
            <LuPhone className="h-3.5 w-3.5" />
            <span>{t("trackOrder.tabPhone", { defaultValue: "Phone" })}</span>
          </button>
        </div>

        {/* Error Alert from Server or Validation */}
        {(validationError || error) && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-2xl border border-red-500/25 bg-red-500/10 p-3 text-xs text-red-800 dark:text-red-300 shadow-xs"
          >
            <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <p className="m-0 leading-relaxed font-medium">
              {validationError ||
                error ||
                t("trackOrder.notFoundMessage", {
                  defaultValue:
                    "No active order was found matching the provided details. Please verify your info and try again.",
                })}
            </p>
          </div>
        )}

        {/* Lookup Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="order-search-input"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-(--color-text-main)/70"
            >
              {activeTab === "order_id"
                ? t("trackOrder.orderIdLabel", { defaultValue: "Order ID or Number" })
                : activeTab === "email"
                  ? t("trackOrder.emailLabel", { defaultValue: "Email Address" })
                  : t("trackOrder.phoneLabel", { defaultValue: "Phone Number" })}
            </label>
            <div className="relative">
              <input
                id="order-search-input"
                type={activeTab === "email" ? "email" : activeTab === "phone" ? "tel" : "text"}
                value={searchValue}
                onChange={e => {
                  setSearchValue(e.target.value);
                  setValidationError("");
                }}
                placeholder={
                  activeTab === "order_id"
                    ? t("trackOrder.orderIdPlaceholder", {
                        defaultValue: "e.g. order_01J... or 1024",
                      })
                    : activeTab === "email"
                      ? t("trackOrder.emailPlaceholder", {
                          defaultValue: "e.g. yourname@example.com",
                        })
                      : t("trackOrder.phonePlaceholder", {
                          defaultValue: "e.g. +31612345678",
                        })
                }
                className="w-full rounded-2xl border border-(--color-highlight)/20 bg-(--color-component-background)/30 px-4 py-3.5 text-sm text-(--color-text-main) placeholder:text-(--color-text-main)/40 outline-none transition duration-200 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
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
