import { LuSparkles, LuStar } from "react-icons/lu";

const ribbonItems = [
  "Fresh Mediterranean",
  "Daily Mezze Bar",
  "Organic Stone-Ground Tahini",
  "Amsterdam West • De Pijp • Zuidas",
  "100% Wholesome Living",
  "Secret Hummus Formula",
  "Golden Herb Falafel",
  "Warm European Hospitality",
];

export default function Strip() {
  return (
    <div className="relative w-full overflow-hidden bg-[#1b382b] py-3.5 sm:py-4.5 border-y border-white/10 select-none">
      <div className="animate-marquee flex items-center gap-6 sm:gap-10">
        {[...ribbonItems, ...ribbonItems].map((item, index) => (
          <div
            key={`strip-item-${index}`}
            className="flex items-center gap-4 sm:gap-6 shrink-0"
          >
            <span className="font-editorial text-sm sm:text-base lg:text-lg font-normal tracking-[0.14em] uppercase text-[#f7f3ec] whitespace-nowrap">
              {item}
            </span>
            <LuSparkles size={12} className="text-[#c96d53] shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
