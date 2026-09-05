import { useTranslation } from "react-i18next";
import {
  LuUser,
  LuMail,
  LuPhone,
  LuMapPin,
  LuFileText,
  LuCalendarDays,
  LuClock3,
  LuCheck,
  LuCircleAlert,
  LuShieldCheck,
  LuClock,
} from "react-icons/lu";

export default function CheckoutFormCard({
  formData,
  touched,
  validationErrors,
  todayAmsterdamDate,
  handleInputChange,
  handleBlur,
  handleOrderKindChange,
  handleDateChange,
  handleTimeChange,
}) {
  const { t } = useTranslation();
  const isScheduled = formData.order_kind === "scheduled";

  return (
    <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-5 shadow-[0_16px_36px_rgba(87,16,32,0.06)] backdrop-blur-xs sm:p-7">
      {/* ── 1. Contact Information ── */}
      <div>
        <div className="mb-3.5 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuUser className="h-4 w-4" />
          </div>
          <h2 className="text-base font-bold text-(--color-text-main)">
            {t("checkout.contactInfo", { defaultValue: "Contact Information" })}
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Full Name */}
          <div>
            <label
              htmlFor="checkout-name"
              className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
            >
              {t("checkout.fullName", { defaultValue: "Full Name" })} *
            </label>
            <div className="relative">
              <LuUser className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--color-text-main)/40" />
              <input
                id="checkout-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder={t("checkout.fullNamePlaceholder", { defaultValue: "e.g. Tariq Ali" })}
                value={formData.name}
                onChange={handleInputChange}
                onBlur={handleBlur}
                aria-invalid={touched.name && !!validationErrors.name}
                className={`w-full rounded-xl border bg-(--color-component-background)/30 pl-9 pr-3 py-2 text-sm text-(--color-text-main) outline-none transition ${
                  touched.name && validationErrors.name
                    ? "border-red-500 bg-red-500/5 focus:border-red-600"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background)"
                }`}
              />
            </div>
            {touched.name && validationErrors.name && (
              <p className="mt-1 text-xs text-red-600">{validationErrors.name}</p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label
              htmlFor="checkout-phone"
              className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
            >
              {t("checkout.phone", { defaultValue: "Phone Number" })} *
            </label>
            <div className="relative">
              <LuPhone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--color-text-main)/40" />
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                placeholder={t("checkout.phonePlaceholder", {
                  defaultValue: "e.g. +31 6 12345678",
                })}
                value={formData.phone}
                onChange={handleInputChange}
                onBlur={handleBlur}
                aria-invalid={touched.phone && !!validationErrors.phone}
                className={`w-full rounded-xl border bg-(--color-component-background)/30 pl-9 pr-3 py-2 text-sm text-(--color-text-main) outline-none transition ${
                  touched.phone && validationErrors.phone
                    ? "border-red-500 bg-red-500/5 focus:border-red-600"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background)"
                }`}
              />
            </div>
            {touched.phone && validationErrors.phone && (
              <p className="mt-1 text-xs text-red-600">{validationErrors.phone}</p>
            )}
          </div>

          {/* Email Address */}
          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-email"
              className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
            >
              {t("checkout.email", { defaultValue: "Email Address" })} *
            </label>
            <div className="relative">
              <LuMail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--color-text-main)/40" />
              <input
                id="checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder={t("checkout.emailPlaceholder", {
                  defaultValue: "e.g. tariq@example.com",
                })}
                value={formData.email}
                onChange={handleInputChange}
                onBlur={handleBlur}
                aria-invalid={touched.email && !!validationErrors.email}
                className={`w-full rounded-xl border bg-(--color-component-background)/30 pl-9 pr-3 py-2 text-sm text-(--color-text-main) outline-none transition ${
                  touched.email && validationErrors.email
                    ? "border-red-500 bg-red-500/5 focus:border-red-600"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background)"
                }`}
              />
            </div>
            {touched.email && validationErrors.email && (
              <p className="mt-1 text-xs text-red-600">{validationErrors.email}</p>
            )}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-(--color-highlight)/10" />

      {/* ── 2. Delivery Address ── */}
      <div>
        <div className="mb-3.5 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuMapPin className="h-4 w-4" />
          </div>
          <h2 className="text-base font-bold text-(--color-text-main)">
            {t("checkout.deliveryDetails", { defaultValue: "Delivery Address" })}
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {/* Street & House Number */}
          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-address"
              className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
            >
              {t("checkout.address", { defaultValue: "Street and House Number" })} *
            </label>
            <div className="relative">
              <LuMapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--color-text-main)/40" />
              <input
                id="checkout-address"
                name="address"
                type="text"
                autoComplete="street-address"
                required
                placeholder={t("checkout.addressPlaceholder", {
                  defaultValue: "e.g. Keizersgracht 123",
                })}
                value={formData.address}
                onChange={handleInputChange}
                onBlur={handleBlur}
                aria-invalid={touched.address && !!validationErrors.address}
                className={`w-full rounded-xl border bg-(--color-component-background)/30 pl-9 pr-3 py-2 text-sm text-(--color-text-main) outline-none transition ${
                  touched.address && validationErrors.address
                    ? "border-red-500 bg-red-500/5 focus:border-red-600"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background)"
                }`}
              />
            </div>
            {touched.address && validationErrors.address && (
              <p className="mt-1 text-xs text-red-600">{validationErrors.address}</p>
            )}
          </div>

          {/* Postal Code */}
          <div>
            <label
              htmlFor="checkout-postal_code"
              className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
            >
              {t("checkout.postalCode", { defaultValue: "Postal Code" })} *
            </label>
            <input
              id="checkout-postal_code"
              name="postal_code"
              type="text"
              autoComplete="postal-code"
              required
              placeholder={t("checkout.postalCodePlaceholder", { defaultValue: "e.g. 1015 CJ" })}
              value={formData.postal_code}
              onChange={handleInputChange}
              onBlur={handleBlur}
              aria-invalid={touched.postal_code && !!validationErrors.postal_code}
              className={`w-full rounded-xl border bg-(--color-component-background)/30 px-3 py-2 text-sm text-(--color-text-main) outline-none transition ${
                touched.postal_code && validationErrors.postal_code
                  ? "border-red-500 bg-red-500/5 focus:border-red-600"
                  : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background)"
              }`}
            />
            {touched.postal_code && validationErrors.postal_code && (
              <p className="mt-1 text-xs text-red-600">{validationErrors.postal_code}</p>
            )}
          </div>

          {/* Order Notes */}
          <div className="sm:col-span-3">
            <label
              htmlFor="checkout-order_notes"
              className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
            >
              {t("checkout.orderNotes", { defaultValue: "Delivery & Kitchen Notes (Optional)" })}
            </label>
            <div className="relative">
              <LuFileText className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-(--color-text-main)/40" />
              <textarea
                id="checkout-order_notes"
                name="order_notes"
                rows={2}
                placeholder={t("checkout.orderNotesPlaceholder", {
                  defaultValue: "e.g. Ring bell twice, door code, allergy notes...",
                })}
                value={formData.order_notes}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-(--color-highlight)/20 bg-(--color-component-background)/30 pl-9 pr-3 py-2 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight) focus:bg-(--color-background)"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="my-5 border-t border-(--color-highlight)/10" />

      {/* ── 3. Delivery Timing / Scheduling ── */}
      <div>
        <div className="mb-3.5 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuCalendarDays className="h-4 w-4" />
          </div>
          <h2 className="text-base font-bold text-(--color-text-main)">
            {t("checkout.orderScheduling", { defaultValue: "Delivery Timing" })}
          </h2>
        </div>

        {/* Compact Toggle Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            id="checkout-order-kind-immediate"
            type="button"
            onClick={() => handleOrderKindChange("immediate")}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-left transition ${
              !isScheduled
                ? "border-(--color-highlight) bg-(--color-highlight)/8 shadow-xs"
                : "border-(--color-highlight)/15 bg-(--color-component-background)/20 hover:border-(--color-highlight)/35"
            }`}
          >
            <div>
              <div className="flex items-center gap-1.5 font-bold text-sm text-(--color-text-main)">
                <LuClock className="h-4 w-4 text-(--color-highlight)" />
                <span>
                  {t("checkout.orderKind.immediateTitle", { defaultValue: "As Soon As Possible" })}
                </span>
              </div>
              <p className="m-0 mt-0.5 text-xs text-(--color-text-main)/60">
                {t("checkout.orderKind.immediateDesc", {
                  defaultValue: "Freshly prepared & delivered right away",
                })}
              </p>
            </div>
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                !isScheduled
                  ? "border-(--color-highlight) bg-(--color-highlight) text-white"
                  : "border-(--color-highlight)/30"
              }`}
            >
              {!isScheduled && <LuCheck className="h-3 w-3" />}
            </span>
          </button>

          <button
            id="checkout-order-kind-scheduled"
            type="button"
            onClick={() => handleOrderKindChange("scheduled")}
            className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 text-left transition ${
              isScheduled
                ? "border-(--color-highlight) bg-(--color-highlight)/8 shadow-xs"
                : "border-(--color-highlight)/15 bg-(--color-component-background)/20 hover:border-(--color-highlight)/35"
            }`}
          >
            <div>
              <div className="flex items-center gap-1.5 font-bold text-sm text-(--color-text-main)">
                <LuCalendarDays className="h-4 w-4 text-(--color-highlight)" />
                <span>
                  {t("checkout.orderKind.scheduledTitle", { defaultValue: "Schedule for Later" })}
                </span>
              </div>
              <p className="m-0 mt-0.5 text-xs text-(--color-text-main)/60">
                {t("checkout.orderKind.scheduledDesc", {
                  defaultValue: "Choose custom delivery date & time",
                })}
              </p>
            </div>
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                isScheduled
                  ? "border-(--color-highlight) bg-(--color-highlight) text-white"
                  : "border-(--color-highlight)/30"
              }`}
            >
              {isScheduled && <LuCheck className="h-3 w-3" />}
            </span>
          </button>
        </div>

        {/* Date & Time Selectors (only when scheduled) */}
        {isScheduled && (
          <div className="mt-3.5 rounded-xl border border-(--color-highlight)/15 bg-(--color-component-background)/30 p-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-requested_date"
                  className="mb-1 flex items-center gap-1 text-xs font-semibold text-(--color-text-main)/80"
                >
                  <LuCalendarDays className="h-3.5 w-3.5 text-(--color-highlight)" />
                  {t("checkout.deliveryDate", { defaultValue: "Delivery Date" })} *
                </label>
                <input
                  id="checkout-requested_date"
                  name="requested_date"
                  type="date"
                  min={todayAmsterdamDate}
                  value={formData.requested_date}
                  onChange={e => handleDateChange(e.target.value)}
                  className="w-full rounded-lg border border-(--color-highlight)/20 bg-(--color-background) px-3 py-1.5 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight)"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-requested_time"
                  className="mb-1 flex items-center gap-1 text-xs font-semibold text-(--color-text-main)/80"
                >
                  <LuClock3 className="h-3.5 w-3.5 text-(--color-highlight)" />
                  {t("checkout.deliveryTime", { defaultValue: "Delivery Time" })} *
                </label>
                <input
                  id="checkout-requested_time"
                  name="requested_time"
                  type="time"
                  step="1800"
                  value={formData.requested_time}
                  onChange={e => handleTimeChange(e.target.value)}
                  className="w-full rounded-lg border border-(--color-highlight)/20 bg-(--color-background) px-3 py-1.5 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight)"
                />
              </div>
            </div>

            {validationErrors.slot ? (
              <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-xs text-red-700">
                <LuCircleAlert className="h-3.5 w-3.5 shrink-0" />
                <span>{validationErrors.slot}</span>
              </div>
            ) : (
              <div className="mt-2.5 flex items-center gap-1 text-[0.72rem] text-(--color-text-main)/60">
                <LuShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>
                  {t("checkout.slotHelp", {
                    defaultValue: "Select at least 30 minutes in advance (Europe/Amsterdam).",
                  })}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
