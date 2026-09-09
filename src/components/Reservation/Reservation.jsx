import { useMemo, useState } from "react";
import {
  LuCalendarDays,
  LuCheck,
  LuChevronDown,
  LuClock3,
  LuHeart,
  LuMail,
  LuMapPin,
  LuPhone,
  LuSparkles,
  LuUsers,
  LuUtensils,
} from "react-icons/lu";
import { useTranslation } from "react-i18next";
import {
  backendUrl,
  Restaurant_Email,
  Restaurant_Name,
  Restaurant_Phone,
} from "../../utils/constants";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  date: "",
  time: "",
  persons: "2",
  message: "",
};

const diningSpaces = [
  {
    id: "main",
    name: "Main Dining Room",
    vibe: "Warm Olive Tones & Candlelight",
    image: "/mima-images/0e8f477e8f858732b95bd74b5e07a538.jpeg",
    tag: "Most Popular",
  },
  {
    id: "intimate",
    name: "Intimate Nook",
    vibe: "Cozy Corners for Conversation",
    image: "/mima-images/642d264a6731c4ca7f3ae838_Mima-080_websafe.jpg",
    tag: "Date Night",
  },
  {
    id: "sunlit",
    name: "Sunlit Gathering",
    vibe: "Bright Daytime Mezze & Brunch",
    image: "/mima-images/642d1e04e3a4945f453e234d_Mima-124_websafe-p-1080.jpg",
    tag: "Shared Feasts",
  },
];

const diningOccasions = [
  "Casual Mezze Dinner",
  "Romantic Date Night",
  "Family Celebration",
  "Business Gathering",
  "Weekend Brunch",
];

export default function Reservation() {
  const { t } = useTranslation();
  const [form, setForm] = useState(initialForm);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [selectedSpaceIndex, setSelectedSpaceIndex] = useState(0);
  const [selectedOccasion, setSelectedOccasion] = useState("");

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

  const handlePersonSelect = count => {
    setForm(prev => ({ ...prev, persons: String(count) }));
    if (success) setSuccess(false);
  };

  const handleOccasionSelect = occasion => {
    setSelectedOccasion(occasion);
    setForm(prev => {
      const baseMsg = prev.message.replace(/\[Occasion:.*?\]/g, "").trim();
      const newMsg = baseMsg ? `${baseMsg} [Occasion: ${occasion}]` : `[Occasion: ${occasion}]`;
      return { ...prev, message: newMsg };
    });
    if (success) setSuccess(false);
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

      const res = await fetch(`${backendUrl}/email/belqees`, {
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
      setSelectedOccasion("");
    } catch (error) {
      setApiError(error.message || "Error occured, Please try again");
    } finally {
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
      setLoading(false);
    }
  };

  const activeSpace = diningSpaces[selectedSpaceIndex];

  return (
    <section
      id="reservation"
      className="relative overflow-hidden bg-[#f7f3ec] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24 border-t border-[#1b382b]/8"
    >
      {/* Background Decorative Accents */}
      <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-[#1b382b]/5 blur-3xl" />

      <div className="mx-auto w-full max-w-7xl">
        {/* Section Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1b382b]/15 bg-[#1b382b]/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1b382b]">
            <LuSparkles size={12} className="text-[#c96d53]" />
            {t("reservationSection.eyebrow")} • {Restaurant_Name}
          </span>

          <h2 className="mt-3.5 font-editorial text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#1b382b] leading-[1.08]">
            {t("reservationSection.heading")}
          </h2>

          {/* Live Availability Pill */}
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1 text-xs font-medium text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Tables available today for Lunch & Dinner in Amsterdam</span>
          </div>
        </div>

        {/* 2-Column Grid: Visual Space Showcase Left + Booking Suite Right */}
        <div className="mt-10 sm:mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Column: Visual Dining Space Explorer (Exciting interactive photos) */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="relative overflow-hidden rounded-3xl aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] bg-[#1b382b] shadow-md border-4 border-white group">
              <img
                src={activeSpace.image}
                alt={activeSpace.name}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1b382b]/90 via-[#1b382b]/25 to-black/20" />

              {/* Floating Top Badge */}
              <span className="absolute top-3.5 left-3.5 rounded-full bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#f7f3ec] backdrop-blur-md border border-white/20">
                {activeSpace.tag}
              </span>

              {/* Bottom Details */}
              <div className="absolute bottom-3.5 inset-x-3.5 text-white">
                <p className="font-editorial text-xl font-normal text-[#f2d5bb] leading-tight">
                  {activeSpace.name}
                </p>
                <p className="text-xs text-white/75 mt-0.5 font-light">{activeSpace.vibe}</p>
              </div>
            </div>

            {/* Atmosphere Thumbnails Switcher */}
            <div className="grid grid-cols-3 gap-2">
              {diningSpaces.map((space, idx) => (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => setSelectedSpaceIndex(idx)}
                  className={`cursor-pointer overflow-hidden rounded-xl border p-1 text-left transition-all ${
                    selectedSpaceIndex === idx
                      ? "border-[#1b382b] bg-white shadow-sm ring-2 ring-[#c96d53]"
                      : "border-transparent bg-white/60 hover:bg-white"
                  }`}
                >
                  <div className="h-12 w-full overflow-hidden rounded-lg">
                    <img
                      src={space.image}
                      alt={space.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="mt-1 text-[10px] font-semibold text-[#1b382b] truncate px-1">
                    {space.name}
                  </p>
                </button>
              ))}
            </div>

            {/* Direct Phone & Occasions */}
            <div className="rounded-2xl border border-[#1b382b]/10 bg-white/70 p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between text-xs text-[#19201c]/80">
                <span>Immediate booking assistance:</span>
                <a
                  href={`tel:${Restaurant_Phone}`}
                  className="font-semibold text-[#1b382b] hover:text-[#c96d53] transition flex items-center gap-1.5"
                >
                  <LuPhone size={13} className="text-[#c96d53]" />
                  <span>{Restaurant_Phone}</span>
                </a>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#1b382b]/8">
                {(Array.isArray(celebrationMoments)
                  ? celebrationMoments
                  : ["Daily Mezze", "Group Feasts", "Fresh Baked Pita"]
                ).map(item => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1 rounded-full border border-[#1b382b]/10 bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1b382b]"
                  >
                    <LuCheck size={11} className="text-[#c96d53]" />
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Architectural Reservation Booking Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#1b382b]/12 bg-white/90 p-6 sm:p-8 lg:p-9 shadow-md backdrop-blur-xs">
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
                {/* Occasion Quick Pills */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#1b382b]/70 mb-2">
                    Select Occasion (Optional):
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {diningOccasions.map(occ => (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => handleOccasionSelect(occ)}
                        className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                          selectedOccasion === occ
                            ? "bg-[#1b382b] text-[#f7f3ec] shadow-xs"
                            : "bg-[#1b382b]/6 text-[#1b382b] hover:bg-[#1b382b]/12"
                        }`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b382b] mb-1.5">
                      {t("reservationSection.form.nameLabel")} *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder={t("reservationSection.form.namePlaceholder")}
                      className="w-full rounded-xl border border-[#1b382b]/15 bg-white px-4 py-2.5 sm:py-3 text-sm text-[#19201c] outline-none transition placeholder:text-[#19201c]/40 focus:border-[#1b382b] focus:ring-1 focus:ring-[#1b382b]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b382b] mb-1.5">
                      {t("reservationSection.form.emailLabel")} *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder={t("reservationSection.form.emailPlaceholder")}
                      className="w-full rounded-xl border border-[#1b382b]/15 bg-white px-4 py-2.5 sm:py-3 text-sm text-[#19201c] outline-none transition placeholder:text-[#19201c]/40 focus:border-[#1b382b] focus:ring-1 focus:ring-[#1b382b]"
                    />
                  </div>
                </div>

                {/* Phone & Date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b382b] mb-1.5">
                      {t("reservationSection.form.phoneLabel")} *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      placeholder={t("reservationSection.form.phonePlaceholder")}
                      className="w-full rounded-xl border border-[#1b382b]/15 bg-white px-4 py-2.5 sm:py-3 text-sm text-[#19201c] outline-none transition placeholder:text-[#19201c]/40 focus:border-[#1b382b] focus:ring-1 focus:ring-[#1b382b]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b382b] mb-1.5">
                      {t("reservationSection.form.dateLabel")} *
                    </label>
                    <div className="relative">
                      <LuCalendarDays
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1b382b]/50 pointer-events-none"
                      />
                      <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        min={minDate}
                        required
                        className="w-full rounded-xl border border-[#1b382b]/15 bg-white py-2.5 sm:py-3 pl-10 pr-3 text-sm text-[#19201c] outline-none transition focus:border-[#1b382b] focus:ring-1 focus:ring-[#1b382b]"
                      />
                    </div>
                  </div>
                </div>

                {/* Time & Guests */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b382b] mb-1.5">
                      {t("reservationSection.form.timeLabel")} *
                    </label>
                    <div className="relative">
                      <LuClock3
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1b382b]/50 pointer-events-none"
                      />
                      <input
                        type="time"
                        name="time"
                        value={form.time}
                        onChange={handleChange}
                        required
                        step="3600"
                        min="12:00"
                        max="22:30"
                        className="w-full rounded-xl border border-[#1b382b]/15 bg-white py-2.5 sm:py-3 pl-10 pr-3 text-sm text-[#19201c] outline-none transition focus:border-[#1b382b] focus:ring-1 focus:ring-[#1b382b]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b382b] mb-1.5">
                      {t("reservationSection.form.personsLabel")} *
                    </label>
                    <div className="relative">
                      <LuUsers
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1b382b]/50 pointer-events-none"
                      />
                      <select
                        name="persons"
                        value={form.persons}
                        onChange={handleChange}
                        required
                        className="w-full appearance-none rounded-xl border border-[#1b382b]/15 bg-white py-2.5 sm:py-3 pl-10 pr-8 text-sm text-[#19201c] outline-none transition focus:border-[#1b382b]"
                      >
                        {[1, 2, 3, 4, 5, 6].map(count => (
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
                        size={15}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#1b382b]/50 pointer-events-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Select Guest Count Buttons */}
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#1b382b]/60 mr-1">
                    Quick Select:
                  </span>
                  {[1, 2, 3, 4, 5, 6].map(count => (
                    <button
                      key={`guest-btn-${count}`}
                      type="button"
                      onClick={() => handlePersonSelect(count)}
                      className={`cursor-pointer h-7.5 w-7.5 rounded-full text-xs font-semibold transition-all ${
                        Number(form.persons) === count
                          ? "bg-[#1b382b] text-white shadow-xs scale-105"
                          : "bg-[#1b382b]/8 text-[#1b382b] hover:bg-[#1b382b]/15"
                      }`}
                    >
                      {count === 6 ? "6+" : count}
                    </button>
                  ))}
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-[0.16em] text-[#1b382b] mb-1.5">
                    {t("reservationSection.form.messageLabel")}
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={2}
                    placeholder={t("reservationSection.form.messagePlaceholder")}
                    className="w-full resize-none rounded-xl border border-[#1b382b]/15 bg-white px-4 py-2.5 text-sm text-[#19201c] outline-none transition placeholder:text-[#19201c]/40 focus:border-[#1b382b]"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full cursor-pointer rounded-full bg-[#1b382b] py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#f7f3ec] shadow-sm transition-all duration-300 hover:bg-[#274938] hover:shadow-md hover:-translate-y-0.5 disabled:opacity-50"
                >
                  {loading
                    ? t("reservationSection.form.loadingMsg")
                    : t("reservationSection.form.submitButton")}
                </button>
              </form>

              {/* Status Feedback */}
              {success && (
                <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-center text-xs sm:text-sm font-semibold text-emerald-900">
                  <p className="flex items-center justify-center gap-2">
                    <LuCheck size={16} className="text-emerald-700" />
                    {t("reservationSection.form.successMessage")}
                  </p>
                </div>
              )}

              {apiError && (
                <div className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3.5 text-center text-xs sm:text-sm font-medium text-red-600">
                  {apiError}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
