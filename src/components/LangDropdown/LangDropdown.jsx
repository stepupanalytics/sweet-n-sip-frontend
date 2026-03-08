import { useEffect, useMemo, useRef, useState } from "react";
import { LuChevronDown, LuChevronUp } from "react-icons/lu";

const defaultOptions = [
  {
    code: "en",
    shortLabel: "EN",
    label: "English",
    flagSrc: "/flag-gb.png",
    flagAlt: "English",
  },
  {
    code: "nl",
    shortLabel: "NL",
    label: "Dutch",
    flagSrc: "/flag-nl.png",
    flagAlt: "Nederlands",
  },
];

export default function LangDropdown({
  value = "en",
  options = defaultOptions,
  onChange,
  compact = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedLanguage = useMemo(
    () => options.find(language => language.code === value) || options[0],
    [options, value]
  );

  useEffect(() => {
    const handleOutsideClick = event => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleEscapeKey = event => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  const handleSelectLanguage = code => {
    if (onChange) {
      onChange(code);
    }
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        aria-label="Select language"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen(prev => !prev)}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d8cdbe] bg-[#ece7dc] text-(--color-text-main) shadow-[0_6px_14px_rgba(87,16,32,0.08)] transition duration-200 hover:border-(--color-highlight)/30 hover:bg-[#f1ece2] ${
          compact ? "px-2.5 py-1.5" : "px-4 py-2.5"
        }`}
      >
        <span
          className={`inline-flex items-center justify-center rounded-full bg-white shadow-[0_4px_10px_rgba(87,16,32,0.08)] ${
            compact ? "h-6 w-6" : "h-7 w-7"
          }`}
        >
          <img
            src={selectedLanguage.flagSrc}
            alt={selectedLanguage.flagAlt}
            className={`${compact ? "h-3.5 w-4" : "h-4 w-5"} rounded-sm`}
          />
        </span>

        <span className={`font-semibold tracking-wide ${compact ? "text-sm" : "text-[1.05rem]"}`}>
          {selectedLanguage.shortLabel}
        </span>

        {isOpen ? (
          <LuChevronUp size={compact ? 16 : 18} className="text-(--color-text-main)/75" />
        ) : (
          <LuChevronDown size={compact ? 16 : 18} className="text-(--color-text-main)/75" />
        )}
      </button>

      <div
        role="menu"
        className={`absolute right-0 z-50 mt-2 rounded-[1.4rem] border border-[#d8cdbe] bg-[#f2f0eb] p-2 shadow-[0_18px_36px_rgba(42,30,31,0.18)] transition duration-200 ${
          compact ? "w-[min(14rem,calc(100vw-1rem))]" : "w-[min(15rem,calc(100vw-1.5rem))]"
        } ${
          isOpen
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        {options.map(language => {
          const isSelected = selectedLanguage.code === language.code;

          return (
            <button
              key={language.code}
              type="button"
              role="menuitem"
              onClick={() => handleSelectLanguage(language.code)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-(--color-text-main) transition duration-200 ${
                isSelected ? "bg-[#e7e2d6]" : "hover:bg-[#eae5da]"
              }`}
            >
              <span
                className={`inline-flex items-center justify-center rounded-full bg-white shadow-[0_4px_10px_rgba(87,16,32,0.08)] ${
                  compact ? "h-6 w-6" : "h-7 w-7"
                }`}
              >
                <img
                  src={language.flagSrc}
                  alt={language.flagAlt}
                  className={`${compact ? "h-3.5 w-4" : "h-4 w-5"} rounded-sm`}
                />
              </span>
              <span className={`${compact ? "text-[0.98rem]" : "text-[1.06rem]"} font-medium`}>
                {language.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
