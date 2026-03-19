import { useMemo, useState } from "react";
import { LuCalendarDays, LuChevronDown, LuClock3, LuUsers } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { backendUrl, Restaurant_Name } from "../../utils/constants";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  date: "",
  time: "",
  persons: "2",
  message: "",
};

export default function Reservation() {
  const { t } = useTranslation();
  const [form, setForm] = useState(initialForm);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const celebrationMoments = t("reservationSection.celebrationMoments", { returnObjects: true });

  const minDate = useMemo(() => {
    const today = new Date();
    const offset = today.getTimezoneOffset() * 60 * 1000;
    return new Date(today.getTime() - offset).toISOString().split("T")[0];
  }, []);

  const handleChange = event => {
    const { name, value } = event.target;
    const nextValue = name === "time" && value ? `${value.slice(0, 2)}:00` : value;
    setForm(prev => ({ ...prev, [name]: nextValue }));

    if (success) {
      setSuccess(false);
    }
  };

  const handleSubmit = async event => {
    event.preventDefault();
    setLoading(true);
    setApiError("");
    setSuccess(false);
    let timeoutId;

    try {
      const controller = new AbortController();
      timeoutId = window.setTimeout(() => controller.abort(), 15000);

      const res = await fetch(`${backendUrl}/whatsapp/belqees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: controller.signal,
      });

      window.clearTimeout(timeoutId);
      const data = await res.json();

      if (!res.ok) {
        setApiError(data?.message || "Submission failed");
        return;
      }

      setSuccess(true);
      setForm(initialForm);
    } catch (error) {
      setApiError(error.message || "Error occured, Please try again");
    } finally {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      setLoading(false);
    }
  };

  return (
    <section
      id="reservation"
      className="relative isolate overflow-hidden bg-(--color-background) px-4 py-16 sm:px-6 lg:px-10 lg:py-20"
    >
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-28 top-12 h-64 w-64 rounded-full bg-(--color-text-highlight)/24 blur-3xl" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-linear-to-r from-transparent via-(--color-highlight)/18 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <div className="mb-8 text-center sm:mb-10">
          <h1 className="text-sm font-semibold uppercase tracking-[0.26em] text-(--color-text-highlight) sm:text-base">
            {Restaurant_Name} {t("reservationSection.eyebrow")}
          </h1>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            {t("reservationSection.heading")}
          </h2>
        </div>

        <div className="grid gap-7 lg:grid-cols-[0.95fr_1.05fr]">
          <aside className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-(--color-component-background) shadow-[0_24px_40px_rgba(87,16,32,0.16)]">
            <div className="h-full bg-linear-to-br from-(--color-component-background) via-(--color-background)/70 to-white/55 p-6 sm:p-8 lg:p-10">
              <p className="inline-flex items-center rounded-full border border-(--color-highlight)/15 bg-white/55 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-(--color-highlight)">
                {t("reservationSection.badge")}
              </p>

              <h3 className="mt-5 text-2xl font-semibold text-(--color-text-main) sm:text-3xl">
                {t("reservationSection.sideHeading")}
              </h3>

              <p className="mt-4 max-w-[38ch] text-(--color-text-main)/82 sm:text-lg">
                {t("reservationSection.sideDescription")}
              </p>

              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {(Array.isArray(celebrationMoments) ? celebrationMoments : []).map(item => (
                  <div
                    key={item}
                    className="rounded-2xl border border-(--color-highlight)/12 bg-white/60 px-4 py-3 text-sm font-semibold text-(--color-text-main)"
                  >
                    {item}
                  </div>
                ))}
              </div>

              <div className="mt-8 space-y-3 rounded-2xl border border-(--color-highlight)/14 bg-(--color-highlight) px-5 py-5 text-(--color-background) shadow-[0_16px_30px_rgba(87,16,32,0.24)]">
                <p className="text-sm uppercase tracking-[0.18em] text-(--color-text-highlight)">
                  {t("reservationSection.tipsLabel")}
                </p>
                <p className="text-sm leading-relaxed text-(--color-background)/92">
                  {t("reservationSection.tipsText")}
                </p>
              </div>
            </div>
          </aside>

          <div className="overflow-hidden rounded-4xl border border-(--color-highlight)/15 bg-white/65 p-6 shadow-[0_24px_40px_rgba(87,16,32,0.12)] backdrop-blur-sm sm:p-8 lg:p-10">
            <form onSubmit={handleSubmit} className="grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold text-(--color-text-main)">
                  {t("reservationSection.form.nameLabel")}
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    placeholder={t("reservationSection.form.namePlaceholder")}
                    className="rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 px-4 py-3 text-(--color-text-main) outline-none transition duration-200 placeholder:text-(--color-text-main)/55 focus:border-(--color-text-highlight) focus:ring-2 focus:ring-(--color-text-highlight)/35"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-semibold text-(--color-text-main)">
                  {t("reservationSection.form.emailLabel")}
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder={t("reservationSection.form.emailPlaceholder")}
                    className="rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 px-4 py-3 text-(--color-text-main) outline-none transition duration-200 placeholder:text-(--color-text-main)/55 focus:border-(--color-text-highlight) focus:ring-2 focus:ring-(--color-text-highlight)/35"
                  />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold text-(--color-text-main)">
                  {t("reservationSection.form.phoneLabel")}
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    placeholder={t("reservationSection.form.phonePlaceholder")}
                    className="rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 px-4 py-3 text-(--color-text-main) outline-none transition duration-200 placeholder:text-(--color-text-main)/55 focus:border-(--color-text-highlight) focus:ring-2 focus:ring-(--color-text-highlight)/35"
                  />
                </label>

                <label className="flex flex-col gap-2 text-sm font-semibold text-(--color-text-main)">
                  {t("reservationSection.form.dateLabel")}
                  <span className="relative">
                    <LuCalendarDays
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-highlight)/65"
                    />
                    <input
                      type="date"
                      name="date"
                      value={form.date}
                      onChange={handleChange}
                      min={minDate}
                      required
                      className="w-full rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 py-3 pl-10 pr-4 text-(--color-text-main) outline-none transition duration-200 focus:border-(--color-text-highlight) focus:ring-2 focus:ring-(--color-text-highlight)/35"
                    />
                  </span>
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="flex flex-col gap-2 text-sm font-semibold text-(--color-text-main)">
                  {t("reservationSection.form.timeLabel")}
                  <span className="relative">
                    <LuClock3
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-highlight)/65"
                    />
                    <input
                      type="time"
                      name="time"
                      value={form.time}
                      onChange={handleChange}
                      required
                      step="3600" // 1 hour
                      min="16:00"
                      max="23:00"
                      className="w-full rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 py-3 pl-10 pr-4 text-(--color-text-main) outline-none transition duration-200 focus:border-(--color-text-highlight) focus:ring-2 focus:ring-(--color-text-highlight)/35"
                    />
                  </span>
                </label>

                <label className="flex flex-col gap-2 text-sm font-semibold text-(--color-text-main)">
                  {t("reservationSection.form.personsLabel")}
                  <span className="relative">
                    <LuUsers
                      size={17}
                      className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-(--color-highlight)/65"
                    />
                    <select
                      name="persons"
                      value={form.persons}
                      onChange={handleChange}
                      required
                      className="w-full appearance-none rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 py-3 pl-10 pr-10 text-(--color-text-main) outline-none transition duration-200 focus:border-(--color-text-highlight) focus:ring-2 focus:ring-(--color-text-highlight)/35"
                    >
                      {Array.from({ length: 6 }, (_, index) => index + 1).map(count => (
                        <option key={count} value={count}>
                          {count === 1
                            ? t("reservationSection.form.personOptionOne", { count })
                            : count === 6
                              ? t("reservationSection.form.personOptionPlus", { count })
                              : t("reservationSection.form.personOptionMany", { count })}
                        </option>
                      ))}
                    </select>
                    <LuChevronDown
                      size={16}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-(--color-highlight)/65"
                    />
                  </span>
                </label>
              </div>

              <label className="flex flex-col gap-2 text-sm font-semibold text-(--color-text-main)">
                {t("reservationSection.form.messageLabel")}
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={4}
                  required
                  placeholder={t("reservationSection.form.messagePlaceholder")}
                  className="resize-none rounded-xl border border-(--color-highlight)/18 bg-(--color-background)/55 px-4 py-3 text-(--color-text-main) outline-none transition duration-200 placeholder:text-(--color-text-main)/55 focus:border-(--color-text-highlight) focus:ring-2 focus:ring-(--color-text-highlight)/35"
                />
              </label>

              <button
                type="submit"
                className="mt-1 cursor-pointer rounded-xl bg-(--color-highlight) px-6 py-3.5 text-base font-semibold text-(--color-background) shadow-[0_14px_24px_rgba(87,16,32,0.24)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_28px_rgba(87,16,32,0.32)]"
              >
                {t(`reservationSection.form.${loading ? "loadingMsg" : "submitButton"}`)}
              </button>
            </form>

            <p
              className={`mt-4 min-h-6 text-sm font-medium ${
                success ? "text-(--color-highlight)" : "text-transparent"
              }`}
              aria-live="polite"
            >
              {t("reservationSection.form.successMessage")}
            </p>
            {apiError && (
              <p className={"mt-4 min-h-6 text-sm font-medium text-red-500"} aria-live="polite">
                {apiError}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
