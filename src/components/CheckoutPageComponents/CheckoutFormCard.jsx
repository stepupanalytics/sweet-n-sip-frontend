import { useTranslation } from "react-i18next";
import { isAfterMidnight, OPENING_HOURS } from "../../utils/slotHelper";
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
  LuSparkles,
  LuBike,
  LuStore,
} from "react-icons/lu";

export default function CheckoutFormCard({
  formData,
  touched,
  validationErrors,
  minSelectableDate,
  availableTimeSlots = [],
  selectedLocationInfo,
  handleInputChange,
  handleBlur,
  handleFulfillmentTypeChange,
  handleDateChange,
  handleTimeChange,
}) {
  const { t } = useTranslation();
  const isDelivery = formData.fulfillment_type === "delivery";
  const isToday = formData.order_kind === "today";

  return (
    <div className="rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-4 sm:p-6 md:p-7 shadow-[0_16px_36px_rgba(20,26,68,0.06)] backdrop-blur-xs">
      {/* ── 1. Fulfillment Type Selection (Pickup vs Delivery) ── */}
      <div>
        <div className="mb-3 sm:mb-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
              {isDelivery ? <LuBike className="h-4 w-4" /> : <LuStore className="h-4 w-4" />}
            </div>
            <h2 className="text-sm sm:text-base font-bold text-(--color-text-main)">
              {t("checkout.fulfillmentType", { defaultValue: "Fulfillment Option" })}
            </h2>
          </div>
        </div>

        {/* Fulfillment Type Toggle Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Delivery Option */}
          <button
            id="checkout-fulfillment-delivery"
            type="button"
            onClick={() => handleFulfillmentTypeChange("delivery")}
            className={`group flex cursor-pointer items-center justify-between rounded-xl sm:rounded-2xl border p-3 sm:p-3.5 text-left transition duration-200 ${
              isDelivery
                ? "border-(--color-highlight) bg-(--color-highlight)/8 shadow-[0_4px_12px_rgba(20,26,68,0.08)]"
                : "border-(--color-highlight)/15 bg-(--color-component-background)/20 hover:border-(--color-highlight)/35 hover:bg-(--color-component-background)/35"
            }`}
          >
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div
                className={`mt-0.5 flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg sm:rounded-xl transition-transform duration-200 group-hover:scale-105 ${
                  isDelivery
                    ? "bg-(--color-highlight) text-white"
                    : "bg-(--color-highlight)/10 text-(--color-highlight)"
                }`}
              >
                <LuBike className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <div className="font-bold text-xs sm:text-sm text-(--color-text-main)">
                  {t("checkout.delivery", { defaultValue: "Delivery" })}
                </div>
                <p className="m-0 mt-0.5 text-[0.72rem] sm:text-xs text-(--color-text-main)/60">
                  {t("checkout.deliveryDesc", {
                    defaultValue: "Delivered directly to your door",
                  })}
                </p>
              </div>
            </div>
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                isDelivery
                  ? "border-(--color-highlight) bg-(--color-highlight) text-white"
                  : "border-(--color-highlight)/30"
              }`}
            >
              {isDelivery && <LuCheck className="h-3 w-3" />}
            </span>
          </button>

          {/* Pickup Option */}
          <button
            id="checkout-fulfillment-pickup"
            type="button"
            onClick={() => handleFulfillmentTypeChange("pickup")}
            className={`group flex cursor-pointer items-center justify-between rounded-xl sm:rounded-2xl border p-3 sm:p-3.5 text-left transition duration-200 ${
              !isDelivery
                ? "border-(--color-highlight) bg-(--color-highlight)/8 shadow-[0_4px_12px_rgba(20,26,68,0.08)]"
                : "border-(--color-highlight)/15 bg-(--color-component-background)/20 hover:border-(--color-highlight)/35 hover:bg-(--color-component-background)/35"
            }`}
          >
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div
                className={`mt-0.5 flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg sm:rounded-xl transition-transform duration-200 group-hover:scale-105 ${
                  !isDelivery
                    ? "bg-(--color-highlight) text-white"
                    : "bg-(--color-highlight)/10 text-(--color-highlight)"
                }`}
              >
                <LuStore className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <div className="font-bold text-xs sm:text-sm text-(--color-text-main)">
                  {t("checkout.pickup", { defaultValue: "Pickup" })}
                </div>
                <p className="m-0 mt-0.5 text-[0.72rem] sm:text-xs text-(--color-text-main)/60">
                  {t("checkout.pickupDesc", {
                    defaultValue: "Collect your order at our restaurant",
                  })}
                </p>
              </div>
            </div>
            <span
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                !isDelivery
                  ? "border-(--color-highlight) bg-(--color-highlight) text-white"
                  : "border-(--color-highlight)/30"
              }`}
            >
              {!isDelivery && <LuCheck className="h-3 w-3" />}
            </span>
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 sm:my-5 border-t border-(--color-highlight)/10" />

      {/* ── 2. Contact Information ── */}
      <div>
        <div className="mb-3 sm:mb-3.5 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
            <LuUser className="h-4 w-4" />
          </div>
          <h2 className="text-sm sm:text-base font-bold text-(--color-text-main)">
            {t("checkout.contactInfo", { defaultValue: "Contact Information" })}
          </h2>
        </div>

        <div className="grid gap-2.5 sm:gap-3 sm:grid-cols-2">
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
                    ? "border-red-500 bg-red-500/5 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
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
                    ? "border-red-500 bg-red-500/5 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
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
                    ? "border-red-500 bg-red-500/5 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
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
      <div className="my-4 sm:my-5 border-t border-(--color-highlight)/10" />

      {/* ── 3. Delivery Address OR Pickup Details ── */}
      {isDelivery ? (
        <div>
          <div className="mb-3 sm:mb-3.5 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
              <LuMapPin className="h-4 w-4" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-(--color-text-main)">
              {t("checkout.deliveryDetails", { defaultValue: "Delivery Address" })}
            </h2>
          </div>

          <div className="grid gap-2.5 sm:gap-3 sm:grid-cols-3">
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
                      ? "border-red-500 bg-red-500/5 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
                      : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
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
                    ? "border-red-500 bg-red-500/5 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
                }`}
              />
              {touched.postal_code && validationErrors.postal_code && (
                <p className="mt-1 text-xs text-red-600">{validationErrors.postal_code}</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
              <LuStore className="h-4 w-4" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-(--color-text-main)">
              {t("checkout.pickupInfo", { defaultValue: "Pickup Location" })}
            </h2>
          </div>

          <div className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/30 p-3.5 sm:p-4">
            <p className="m-0 text-sm font-bold text-(--color-text-main)">
              {selectedLocationInfo?.name || "The Sweet'N'Sip"}
            </p>
            {selectedLocationInfo?.address && (
              <p className="m-0 mt-1 text-xs text-(--color-text-main)/70">
                {selectedLocationInfo.address}
              </p>
            )}
            <p className="m-0 mt-2 text-xs leading-relaxed text-(--color-text-main)/60">
              {t("checkout.pickupNotice", {
                defaultValue:
                  "Please pick up your order directly from our restaurant location during your selected time slot.",
              })}
            </p>
          </div>
        </div>
      )}

      {/* Order Notes (Always available) */}
      <div className="mt-3.5 sm:mt-4">
        <label
          htmlFor="checkout-order_notes"
          className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
        >
          {t("checkout.orderNotes", { defaultValue: "Order & Kitchen Notes (Optional)" })}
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
            className="w-full rounded-xl border border-(--color-highlight)/20 bg-(--color-component-background)/30 pl-9 pr-3 py-2 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
          />
        </div>
      </div>

      {/* Divider */}
      <div className="my-4 sm:my-5 border-t border-(--color-highlight)/10" />

      {/* ── 4. Order Timing / 15-Minute Slot Grid ── */}
      <div>
        <div className="mb-3 sm:mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-(--color-highlight)/10 text-(--color-highlight)">
              <LuCalendarDays className="h-4 w-4" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-(--color-text-main)">
              {t("checkout.orderScheduling", { defaultValue: "Order Date & Time" })}
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 sm:px-3 py-0.5 sm:py-1 text-[0.7rem] sm:text-xs font-bold uppercase tracking-wider ${
              isToday
                ? "border border-emerald-600/30 bg-emerald-500/12 text-emerald-800"
                : "border border-(--color-sns-cabin)/30 bg-(--color-sns-cabin)/12 text-(--color-sns-cabin-dark)"
            }`}
          >
            <LuSparkles className="h-3 w-3" />
            {isToday
              ? t("checkout.orderKind.todayTitle", { defaultValue: "Today's Order" })
              : t("checkout.orderKind.scheduledTitle", { defaultValue: "Scheduled Order" })}
          </span>
        </div>

        {/* Date & 15-Minute Slot Selectors */}
        <div className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/25 p-3.5 sm:p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:gap-3 sm:grid-cols-2">
            {/* Date Input */}
            <div>
              <label
                htmlFor="checkout-requested_date"
                className="mb-1 flex items-center gap-1 text-xs font-semibold text-(--color-text-main)/80"
              >
                <LuCalendarDays className="h-3.5 w-3.5 text-(--color-highlight)" />
                {t("checkout.orderDate", { defaultValue: "Date" })} *
              </label>
              <input
                id="checkout-requested_date"
                name="requested_date"
                type="date"
                min={minSelectableDate}
                value={formData.requested_date}
                onChange={e => handleDateChange(e.target.value)}
                className="w-full rounded-xl border border-(--color-highlight)/20 bg-(--color-background) px-3 py-2 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight) focus:ring-2 focus:ring-(--color-highlight)/15"
              />
            </div>

            {/* 15-Minute Slot Select Dropdown */}
            <div>
              <label
                htmlFor="checkout-requested_time"
                className="mb-1 flex items-center gap-1 text-xs font-semibold text-(--color-text-main)/80"
              >
                <LuClock3 className="h-3.5 w-3.5 text-(--color-highlight)" />
                {t("checkout.orderTime", { defaultValue: "Time Slot (15-min)" })} *
              </label>
              <select
                id="checkout-requested_time"
                name="requested_time"
                value={formData.requested_time}
                onChange={e => handleTimeChange(e.target.value)}
                disabled={availableTimeSlots.length === 0}
                className="w-full rounded-xl border border-(--color-highlight)/20 bg-(--color-background) px-3 py-2 text-sm text-(--color-text-main) outline-none transition focus:border-(--color-highlight) focus:ring-2 focus:ring-(--color-highlight)/15 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {availableTimeSlots.length === 0 ? (
                  <option value="">
                    {t("checkout.noSlotsToday", { defaultValue: "No slots left" })}
                  </option>
                ) : (
                  availableTimeSlots.map(slot => (
                    <option key={slot} value={slot}>
                      {isAfterMidnight(slot)
                        ? t("cart.afterMidnightSlot", { time: slot, defaultValue: "{{time}} (after midnight)" })
                        : slot}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* Validation & Slot Info */}
          {validationErrors.slot ? (
            <div className="mt-3 flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1.5 text-xs text-red-700">
              <LuCircleAlert className="h-3.5 w-3.5 shrink-0" />
              <span>{validationErrors.slot}</span>
            </div>
          ) : (
            <div className="mt-3 flex items-center gap-1.5 text-[0.72rem] text-(--color-text-main)/60">
              <LuShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>
                {t("checkout.operatingHoursNotice", {
                  ...OPENING_HOURS,
                  defaultValue: "Collection from {{open}} to {{close}}, London time, every day.",
                })}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
