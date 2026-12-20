import { useTranslation } from "../../translations/en";
import { LuUser, LuMail, LuPhone, LuCar } from "react-icons/lu";

export default function CheckoutFormCard({
  formData,
  touched,
  validationErrors,
  handleInputChange,
  handleBlur,
}) {
  const { t } = useTranslation();

  const fieldClass = hasError =>
    `w-full rounded-xl border bg-(--color-component-background)/30 pl-10 pr-3.5 py-2.5 sm:py-3 text-sm text-(--color-text-main) placeholder:text-(--color-text-main)/40 outline-none transition ${
      hasError
        ? "border-red-500 bg-red-500/5 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
        : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
    }`;

  return (
    <div className="flex flex-col rounded-2xl sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/95 p-5 sm:p-6 md:p-7 shadow-[0_16px_36px_rgba(20,26,68,0.06)] backdrop-blur-xs">
      <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-3.5 sm:pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-(--color-text-main)">
            {t("checkout.contactInfo", { defaultValue: "Your Details" })}
          </h2>
          <p className="m-0 mt-0.5 text-xs text-(--color-text-main)/60">
            {t("checkout.contactInfoSub", {
              defaultValue: "We'll use these for your order receipt and collection.",
            })}
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center rounded-full border border-(--color-highlight)/15 bg-(--color-component-background)/40 px-2.5 py-0.5 text-[0.68rem] font-semibold text-(--color-text-main)/65">
          {t("checkout.requiredBadge", { defaultValue: "All fields required" })}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
        {/* Full Name */}
        <div>
          <label
            htmlFor="checkout-name"
            className="mb-1.5 block text-xs font-semibold text-(--color-text-main)/85"
          >
            {t("checkout.fullName", { defaultValue: "Full Name" })} *
          </label>
          <div className="relative">
            <LuUser className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-main)/40" />
            <input
              id="checkout-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder={t("checkout.fullNamePlaceholder", { defaultValue: "e.g. Oliver Smith" })}
              value={formData.name}
              onChange={handleInputChange}
              onBlur={handleBlur}
              aria-invalid={touched.name && !!validationErrors.name}
              className={fieldClass(touched.name && validationErrors.name)}
            />
          </div>
          {touched.name && validationErrors.name && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{validationErrors.name}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label
            htmlFor="checkout-phone"
            className="mb-1.5 block text-xs font-semibold text-(--color-text-main)/85"
          >
            {t("checkout.phone", { defaultValue: "Phone Number" })} *
          </label>
          <div className="relative">
            <LuPhone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-main)/40" />
            <input
              id="checkout-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              placeholder={t("checkout.phonePlaceholder", {
                defaultValue: "e.g. +44 7700 900123",
              })}
              value={formData.phone}
              onChange={handleInputChange}
              onBlur={handleBlur}
              aria-invalid={touched.phone && !!validationErrors.phone}
              className={fieldClass(touched.phone && validationErrors.phone)}
            />
          </div>
          {touched.phone && validationErrors.phone && (
            <p className="mt-1.5 text-xs font-medium text-red-600">{validationErrors.phone}</p>
          )}
        </div>

        {/* Email Address */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-email"
            className="mb-1.5 block text-xs font-semibold text-(--color-text-main)/85"
          >
            {t("checkout.email", { defaultValue: "Email Address" })} *
          </label>
          <div className="relative">
            <LuMail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-main)/40" />
            <input
              id="checkout-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder={t("checkout.emailPlaceholder", {
                defaultValue: "e.g. oliver.smith@example.co.uk",
              })}
              value={formData.email}
              onChange={handleInputChange}
              onBlur={handleBlur}
              aria-invalid={touched.email && !!validationErrors.email}
              className={fieldClass(touched.email && validationErrors.email)}
            />
          </div>
          {touched.email && validationErrors.email ? (
            <p className="mt-1.5 text-xs font-medium text-red-600">{validationErrors.email}</p>
          ) : (
            <p className="m-0 mt-1 text-[0.72rem] text-(--color-text-main)/55">
              {t("checkout.emailHint", {
                defaultValue: "You can track your order anytime using this email.",
              })}
            </p>
          )}
        </div>

        {/* Vehicle Number */}
        <div className="sm:col-span-2">
          <label
            htmlFor="checkout-vehicle_number"
            className="mb-1.5 block text-xs font-semibold text-(--color-text-main)/85"
          >
            {t("checkout.vehicleNumber", { defaultValue: "Vehicle Registration" })} *
          </label>
          <div className="relative">
            <LuCar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-main)/40" />
            <input
              id="checkout-vehicle_number"
              name="vehicle_number"
              type="text"
              autoComplete="off"
              maxLength={12}
              required
              placeholder={t("checkout.vehicleNumberPlaceholder", {
                defaultValue: "e.g. AB12 CDE",
              })}
              value={formData.vehicle_number}
              onChange={handleInputChange}
              onBlur={handleBlur}
              aria-invalid={touched.vehicle_number && !!validationErrors.vehicle_number}
              className={`${fieldClass(touched.vehicle_number && validationErrors.vehicle_number)} font-mono uppercase tracking-wider`}
            />
          </div>
          {touched.vehicle_number && validationErrors.vehicle_number ? (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {validationErrors.vehicle_number}
            </p>
          ) : (
            <p className="m-0 mt-1 text-[0.72rem] text-(--color-text-main)/55">
              {t("checkout.vehicleHint", {
                defaultValue: "Helps our team bring your order out to the right car.",
              })}
            </p>
          )}
        </div>
      </div>

      <p className="m-0 mt-5 text-[0.72rem] leading-relaxed text-(--color-text-main)/55 sm:hidden">
        {t("checkout.requiredNote", { defaultValue: "Fields marked * are required." })}
      </p>
    </div>
  );
}
