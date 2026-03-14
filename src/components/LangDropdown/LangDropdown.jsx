import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  compactOnMobile = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0, width: 0 });

  const selectedLanguage = useMemo(
    () => options.find(language => language.code === value) || options[0],
    [options, value]
  );

  useEffect(() => {
    const handleOutsideClick = event => {
      const clickedTrigger = containerRef.current?.contains(event.target);
      const clickedMenu = menuRef.current?.contains(event.target);

      if (!clickedTrigger && !clickedMenu) {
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

  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const updateMenuPosition = () => {
      const rect = buttonRef.current?.getBoundingClientRect();

      if (!rect) {
        return;
      }

      const isCompactViewport = compact || (compactOnMobile && window.innerWidth < 1024);
      const viewportPadding = isCompactViewport ? 8 : 12;
      const menuWidth = Math.min(
        isCompactViewport ? 224 : 240,
        window.innerWidth - viewportPadding * 2
      );
      const left = Math.min(
        window.innerWidth - menuWidth - viewportPadding,
        Math.max(viewportPadding, rect.right - menuWidth)
      );

      setMenuPosition({
        top: rect.bottom + 8,
        left,
        width: menuWidth,
      });
    };

    updateMenuPosition();
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);

    return () => {
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [compact, compactOnMobile, isOpen]);

  const menu = (
    <div
      ref={menuRef}
      role="menu"
      className="fixed z-60 rounded-[1.4rem] border border-[#d8cdbe] bg-[#f2f0eb] p-2 shadow-[0_18px_36px_rgba(42,30,31,0.18)]"
      style={{
        top: menuPosition.top,
        left: menuPosition.left,
        width: menuPosition.width,
      }}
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
                compact ? "h-6 w-6" : compactOnMobile ? "h-6 w-6 lg:h-7 lg:w-7" : "h-7 w-7"
              }`}
            >
              <img
                src={language.flagSrc}
                alt={language.flagAlt}
                className={`${
                  compact ? "h-3.5 w-4" : compactOnMobile ? "h-3.5 w-4 lg:h-4 lg:w-5" : "h-4 w-5"
                } rounded-sm`}
              />
            </span>
            <span
              className={`${
                compact
                  ? "text-[0.98rem]"
                  : compactOnMobile
                    ? "text-[0.98rem] lg:text-[1.06rem]"
                    : "text-[1.06rem]"
              } font-medium`}
            >
              {language.label}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Select language"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => setIsOpen(prev => !prev)}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d8cdbe] bg-[#ece7dc] text-(--color-text-main) shadow-[0_6px_14px_rgba(87,16,32,0.08)] transition duration-200 hover:border-(--color-highlight)/30 hover:bg-[#f1ece2] ${
          compact
            ? "px-2.5 py-1.5"
            : compactOnMobile
              ? "px-2.5 py-1.5 lg:px-4 lg:py-2.5"
              : "px-4 py-2.5"
        }`}
      >
        <span
          className={`inline-flex items-center justify-center rounded-full bg-white shadow-[0_4px_10px_rgba(87,16,32,0.08)] ${
            compact ? "h-6 w-6" : compactOnMobile ? "h-6 w-6 lg:h-7 lg:w-7" : "h-7 w-7"
          }`}
        >
          <img
            src={selectedLanguage.flagSrc}
            alt={selectedLanguage.flagAlt}
            className={`${
              compact ? "h-3.5 w-4" : compactOnMobile ? "h-3.5 w-4 lg:h-4 lg:w-5" : "h-4 w-5"
            } rounded-sm`}
          />
        </span>

        {!compact ? (
          <span
            className={
              compactOnMobile
                ? "hidden text-[1.05rem] font-semibold tracking-wide lg:inline"
                : "text-[1.05rem] font-semibold tracking-wide"
            }
          >
            {selectedLanguage.shortLabel}
          </span>
        ) : null}

        {isOpen ? (
          <LuChevronUp
            className={`text-(--color-text-main)/75 ${
              compact ? "h-4 w-4" : compactOnMobile ? "h-4 w-4 lg:h-4.5 lg:w-4.5" : "h-4.5 w-4.5"
            }`}
          />
        ) : (
          <LuChevronDown
            className={`text-(--color-text-main)/75 ${
              compact ? "h-4 w-4" : compactOnMobile ? "h-4 w-4 lg:h-4.5 lg:w-4.5" : "h-4.5 w-4.5"
            }`}
          />
        )}
      </button>
      {isOpen ? createPortal(menu, document.body) : null}
    </div>
  );
}
