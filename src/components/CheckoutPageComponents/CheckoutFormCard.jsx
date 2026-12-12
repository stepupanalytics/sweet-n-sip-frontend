import { useTranslation } from "react-i18next";
import { LuUser, LuMail, LuPhone, LuCar } from "react-icons/lu";

export default function CheckoutFormCard({
  formData,
  touched,
  validationErrors,
  handleInputChange,
  handleBlur,
}) {
  const { t } = useTranslation();

  return (
    // Same padding and header as the order summary card, so the two line up side by side
    <div className="flex flex-col rounded-2xl lg:h-full sm:rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-4 sm:p-5 md:p-6 shadow-[0_16px_36px_rgba(20,26,68,0.06)] backdrop-blur-xs">
      {/* Contact Information */}
      <div className="flex items-center justify-between border-b border-(--color-highlight)/12 pb-3 sm:pb-3.5">
        <h2 className="text-sm sm:text-base font-bold text-(--color-text-main)">
          {t("checkout.contactInfo", { defaultValue: "Contact Information" })}
        </h2>
      </div>

      <div className="mt-3 sm:mt-4">
        <div className="flex flex-col gap-4">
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

          {/* Vehicle Number */}
          <div className="sm:col-span-2">
            <label
              htmlFor="checkout-vehicle_number"
              className="mb-1 block text-xs font-semibold text-(--color-text-main)/80"
            >
              {t("checkout.vehicleNumber", { defaultValue: "Vehicle Number" })} *
            </label>
            <div className="relative">
              <LuCar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--color-text-main)/40" />
              <input
                id="checkout-vehicle_number"
                name="vehicle_number"
                type="text"
                autoComplete="off"
                required
                placeholder={t("checkout.vehicleNumberPlaceholder", {
                  defaultValue: "e.g. AB12 CDE",
                })}
                value={formData.vehicle_number}
                onChange={handleInputChange}
                onBlur={handleBlur}
                aria-invalid={touched.vehicle_number && !!validationErrors.vehicle_number}
                className={`w-full rounded-xl border bg-(--color-component-background)/30 pl-9 pr-3 py-2 text-sm text-(--color-text-main) outline-none transition ${
                  touched.vehicle_number && validationErrors.vehicle_number
                    ? "border-red-500 bg-red-500/5 focus:border-red-600 focus:ring-2 focus:ring-red-500/15"
                    : "border-(--color-highlight)/20 focus:border-(--color-highlight) focus:bg-(--color-background) focus:ring-2 focus:ring-(--color-highlight)/15"
                }`}
              />
            </div>
            {touched.vehicle_number && validationErrors.vehicle_number && (
              <p className="mt-1 text-xs text-red-600">{validationErrors.vehicle_number}</p>
            )}
          </div>
        </div>
      </div>


      <p className="m-0 mt-4 text-[0.72rem] leading-relaxed text-(--color-text-main)/55 lg:mt-auto lg:pt-4">
        {t("checkout.requiredNote", { defaultValue: "Fields marked * are required." })}
      </p>
    </div>
  );
}
