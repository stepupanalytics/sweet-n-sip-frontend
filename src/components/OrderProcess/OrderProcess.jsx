import { useState, useCallback, useEffect } from "react";
import {
  LuArrowRight,
  LuBike,
  LuBuilding2,
  LuCalendarDays,
  LuCheck,
  LuClock,
  LuMapPin,
  LuShieldCheck,
  LuShoppingBag,
  LuSparkles,
  LuUtensils,
} from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { useCart } from "../../context/CartContext";

export default function OrderProcess({ navigateToSection }) {
  const { t } = useTranslation();
  const { cart, setFulfillmentType } = useCart();

  // Sync state with CartContext fulfillment type
  const [activeMode, setActiveMode] = useState(cart.fulfillment_type || "delivery");

  useEffect(() => {
    if (cart.fulfillment_type && cart.fulfillment_type !== activeMode) {
      setActiveMode(cart.fulfillment_type);
    }
  }, [cart.fulfillment_type, activeMode]);

  const handleModeSwitch = useCallback(
    mode => {
      setActiveMode(mode);
      if (setFulfillmentType) {
        setFulfillmentType(mode);
      }
    },
    [setFulfillmentType]
  );

  const handleCtaClick = useCallback(
    e => {
      e.preventDefault();
      if (setFulfillmentType) {
        setFulfillmentType(activeMode);
      }
      if (navigateToSection) {
        navigateToSection("menu");
      } else {
        const menuEl = document.getElementById("menu");
        if (menuEl) {
          menuEl.scrollIntoView({ behavior: "smooth" });
        }
      }
    },
    [activeMode, navigateToSection, setFulfillmentType]
  );

  const isDelivery = activeMode === "delivery";

  // Step Data for Delivery
  const deliverySteps = [
    {
      step: "01",
      icon: LuMapPin,
      title: t("orderProcess.stepsDelivery.0.title", { defaultValue: "Choose Location" }),
      desc: t("orderProcess.stepsDelivery.0.desc", {
        defaultValue: "Select West, De Pijp, or Zuidas and pick ASAP or schedule ahead.",
      }),
      tag: "West • De Pijp • Zuidas",
    },
    {
      step: "02",
      icon: LuUtensils,
      title: t("orderProcess.stepsDelivery.1.title", { defaultValue: "Pick Your Food" }),
      desc: t("orderProcess.stepsDelivery.1.desc", {
        defaultValue: "Choose fresh stone-baked pitas, bowls, salads, and mezze dips.",
      }),
      tag: "Fresh Mediterranean",
    },
    {
      step: "03",
      icon: LuBike,
      title: t("orderProcess.stepsDelivery.2.title", { defaultValue: "Delivery" }),
      desc: t("orderProcess.stepsDelivery.2.desc", {
        defaultValue: "Hot and fresh to your doorstep or park spot in ~25–35 mins.",
      }),
      tag: "~25–35 Min Arrival",
    },
  ];

  // Step Data for Pickup
  const pickupSteps = [
    {
      step: "01",
      icon: LuMapPin,
      title: t("orderProcess.stepsPickup.0.title", { defaultValue: "Choose Location" }),
      desc: t("orderProcess.stepsPickup.0.desc", {
        defaultValue: "Select West, De Pijp, or Zuidas and choose your pickup time.",
      }),
      tag: "West • De Pijp • Zuidas",
    },
    {
      step: "02",
      icon: LuUtensils,
      title: t("orderProcess.stepsPickup.1.title", { defaultValue: "Pick Your Food" }),
      desc: t("orderProcess.stepsPickup.1.desc", {
        defaultValue: "Choose fresh stone-baked pitas, bowls, salads, and mezze dips.",
      }),
      tag: "Fresh Mediterranean",
    },
    {
      step: "03",
      icon: LuShoppingBag,
      title: t("orderProcess.stepsPickup.2.title", { defaultValue: "Pickup" }),
      desc: t("orderProcess.stepsPickup.2.desc", {
        defaultValue: "Ready to collect at the counter in 10–15 mins. Skip the queue.",
      }),
      tag: "10–15 Min Ready",
    },
  ];

  const currentSteps = isDelivery ? deliverySteps : pickupSteps;

  return (
    <section
      id="order-process"
      className="relative bg-[#f7f3ec] px-3.5 py-7 sm:px-6 sm:py-11 md:py-13 border-b border-[#1b382b]/10 select-none"
      aria-label="Order Process"
    >
      <div className="relative mx-auto w-full max-w-7xl">
        {/* Header Bar with Eyebrow, Title & Mode Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4 pb-3.5 sm:pb-5 border-b border-[#1b382b]/10">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#1b382b]/20 bg-white px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#1b382b] shadow-2xs">
              <LuSparkles size={11} className="text-[#c96d53]" />
              <span>{t("orderProcess.eyebrow", { defaultValue: "HOW IT WORKS" })}</span>
            </div>
            <h2 className="mt-2 font-editorial text-2xl xs:text-3xl sm:text-4xl font-light leading-tight text-[#1b382b]">
              {t("orderProcess.heading", { defaultValue: "Order in 3 Simple Steps" })}
            </h2>
          </div>

          {/* Segmented Delivery / Pickup Toggle */}
          <div
            role="group"
            aria-label="Order fulfillment mode"
            className="inline-flex items-center rounded-full bg-white/90 p-1 sm:p-1.5 border border-[#1b382b]/15 shadow-2xs self-start sm:self-auto"
          >
            <button
              type="button"
              aria-pressed={isDelivery}
              onClick={() => handleModeSwitch("delivery")}
              className={`cursor-pointer inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                isDelivery
                  ? "bg-[#1b382b] text-[#f7f3ec] shadow-xs -translate-y-0.5"
                  : "text-[#1b382b]/70 hover:text-[#1b382b]"
              }`}
            >
              <LuBike size={14} className={isDelivery ? "text-[#f2d5bb]" : "text-[#c96d53]"} />
              <span>{t("orderProcess.tabDelivery", { defaultValue: "Delivery" })}</span>
            </button>

            <button
              type="button"
              aria-pressed={!isDelivery}
              onClick={() => handleModeSwitch("pickup")}
              className={`cursor-pointer inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                !isDelivery
                  ? "bg-[#1b382b] text-[#f7f3ec] shadow-xs -translate-y-0.5"
                  : "text-[#1b382b]/70 hover:text-[#1b382b]"
              }`}
            >
              <LuShoppingBag
                size={14}
                className={!isDelivery ? "text-[#f2d5bb]" : "text-[#c96d53]"}
              />
              <span>{t("orderProcess.tabPickup", { defaultValue: "Pickup" })}</span>
            </button>
          </div>
        </div>

        {/* 3 Step Process Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-5 mt-3.5 sm:mt-5">
          {currentSteps.map(stepItem => {
            const IconComponent = stepItem.icon;
            return (
              <div
                key={`${activeMode}-step-${stepItem.step}`}
                className="group rounded-2xl sm:rounded-3xl border border-[#1b382b]/15 bg-white/85 p-4 sm:p-5 lg:p-6 backdrop-blur-xs shadow-2xs transition-all duration-300 hover:bg-white hover:shadow-md hover:-translate-y-0.5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-[#1b382b] text-[#f2d5bb] shadow-2xs group-hover:scale-105 transition-transform duration-300">
                      <IconComponent size={18} className="sm:w-5 sm:h-5" />
                    </div>

                    <span className="font-mono text-[11px] sm:text-xs font-extrabold tracking-wider text-[#c96d53] bg-[#f2d5bb]/60 border border-[#c96d53]/20 px-2 sm:px-2.5 py-0.5 rounded-full">
                      STEP {stepItem.step}
                    </span>
                  </div>

                  <h3 className="mt-3 sm:mt-4 font-editorial text-lg sm:text-xl font-medium text-[#1b382b]">
                    {stepItem.title}
                  </h3>

                  <p className="mt-1 sm:mt-1.5 text-xs sm:text-sm text-[#19201c]/75 font-light leading-relaxed">
                    {stepItem.desc}
                  </p>
                </div>

                <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-[#1b382b]/10 flex items-center justify-between text-[10px] sm:text-xs">
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1b382b]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#c96d53]" />
                    {stepItem.tag}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Row & Trust Badges */}
        <div className="mt-4 sm:mt-6 pt-3.5 sm:pt-5 border-t border-[#1b382b]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3.5 text-[11px] sm:text-xs text-[#19201c]/75">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1b382b]">
              <LuCheck size={13} className="text-[#c96d53]" />
              {t("orderProcess.trustBadges.fresh", { defaultValue: "Fresh Daily" })}
            </span>
            <span className="text-[#1b382b]/20">•</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#1b382b]">
              <LuClock size={13} className="text-[#c96d53]" />
              {isDelivery
                ? t("orderProcess.trustBadges.deliverySpeed", {
                    defaultValue: "~25–35 Min Delivery",
                  })
                : t("orderProcess.trustBadges.pickupSpeed", { defaultValue: "10–15 Min Pickup" })}
            </span>
            <span className="text-[#1b382b]/20 hidden xs:inline">•</span>
            <span className="hidden xs:inline-flex items-center gap-1.5 font-semibold text-[#1b382b]">
              <LuShieldCheck size={13} className="text-[#c96d53]" />
              {t("orderProcess.trustBadges.payment", { defaultValue: "iDEAL & Apple Pay" })}
            </span>
          </div>

          <a
            href="/#menu"
            onClick={handleCtaClick}
            className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#1b382b] px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#f7f3ec] shadow-xs hover:bg-[#234736] hover:shadow-md transition-all shrink-0 hover:-translate-y-0.5 active:translate-y-0 text-center"
          >
            <span>
              {isDelivery
                ? t("orderProcess.ctaDelivery", { defaultValue: "Order Delivery" })
                : t("orderProcess.ctaPickup", { defaultValue: "Order Pickup" })}
            </span>
            <LuArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-1 text-[#f2d5bb]"
            />
          </a>
        </div>

        {/* B2B & Bulk Orders Strip */}
        <div className="mt-3 sm:mt-4 rounded-xl sm:rounded-2xl border border-[#1b382b]/12 bg-white/70 px-3.5 py-2.5 sm:px-4 sm:py-3 backdrop-blur-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span className="mt-0.5 sm:mt-0 flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-[#1b382b]/10 text-[#1b382b]">
              <LuBuilding2 size={13} className="sm:w-3.5 sm:h-3.5" />
            </span>
            <p className="text-[#19201c]/80 leading-snug text-[11px] sm:text-xs">
              <span className="font-bold text-[#1b382b] mr-1">
                {t("orderProcess.b2b.title", { defaultValue: "B2B & Bulk Orders:" })}
              </span>
              {t("orderProcess.b2b.desc", {
                defaultValue:
                  "Schedule your order date & time at checkout. The restaurant will review and accept your booking.",
              })}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0 self-start sm:self-center">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#1b382b]/5 px-2.5 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#c96d53]">
              <LuCalendarDays size={12} />
              {t("orderProcess.b2b.tag", { defaultValue: "Schedule Ahead" })}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
