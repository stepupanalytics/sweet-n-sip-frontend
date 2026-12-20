import { useEffect, useRef, useState } from "react";
import { useTranslation } from "../../translations/en";
import { LuCheck, LuCircleAlert, LuShoppingCart } from "react-icons/lu";
import NutritionSummary from "../Nutrition/NutritionSummary";
import DietTagChips from "./DietTagChips";
import { getSelectionsParts } from "../../utils/cartLine";
import { formatPrice as money } from "../../utils/currency";
import {
  findBuildProduct,
  formatExtraConflict,
  getBaseFromPrice,
  getComposed,
  isAvailable,
  normalizeBuild,
  resolveBuild,
} from "../../utils/mealBuilder";

function formatPrice(price) {
  const num = Number(price);
  return price == null || isNaN(num) ? "" : money(num);
}

/** First available choice, unless the current one still exists and is available. */
function pickChoice(choices, currentId) {
  const current = choices.find(c => c.id === currentId);
  if (current && isAvailable(current)) return current.id;
  return choices.find(isAvailable)?.id || null;
}

function Step({ number, title, subtitle, children }) {
  return (
    <section className="@container rounded-2xl border border-(--color-highlight)/15 bg-(--color-background)/60 p-4 @lg:p-5">
      <header className="mb-3.5 flex items-start gap-2.5">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--color-highlight) text-xs font-bold text-(--color-background) @lg:h-7 @lg:w-7">
          {number}
        </span>
        <div className="min-w-0">
          <h4 className="m-0 text-sm font-bold text-(--color-text-main) sm:text-base">{title}</h4>
          {subtitle && (
            <p className="m-0 mt-0.5 text-xs leading-relaxed text-(--color-text-main)/65">
              {subtitle}
            </p>
          )}
        </div>
      </header>
      {children}
    </section>
  );
}

function ChoiceCard({ selected, disabled, onClick, title, description, price, note }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-full min-h-11 w-full cursor-pointer flex-col items-start gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 disabled:cursor-not-allowed @lg:px-3.5 @lg:py-3 ${
        selected
          ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background) shadow-[0_6px_16px_rgba(176,18,79,0.2)]"
          : "border-(--color-highlight)/15 bg-(--color-background)/80 text-(--color-text-main) hover:border-(--color-highlight)/35 disabled:opacity-50 disabled:hover:border-(--color-highlight)/15"
      }`}
    >
      <span className="flex w-full flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <span className="min-w-0 text-sm font-semibold wrap-break-word">{title}</span>
        {price && <span className="shrink-0 whitespace-nowrap text-xs font-bold">{price}</span>}
      </span>
      {description && (
        <span
          className={`line-clamp-2 text-xs leading-snug ${
            selected ? "text-(--color-background)/85" : "text-(--color-text-main)/65"
          }`}
        >
          {description}
        </span>
      )}
      {note && (
        <span
          className={`text-[0.68rem] font-semibold uppercase tracking-wide ${
            selected ? "text-(--color-background)/85" : "text-(--color-highlight)"
          }`}
        >
          {note}
        </span>
      )}
    </button>
  );
}

function ExtraChip({ extra, selected, disabled, note, onToggle }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onToggle}
      title={note || extra.description || undefined}
      className={`inline-flex min-h-9 max-w-full cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-left text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-8 sm:py-1.5 ${
        selected
          ? "border-(--color-highlight) bg-(--color-highlight) text-(--color-background)"
          : "border-(--color-highlight)/20 bg-(--color-background)/80 text-(--color-text-main) hover:border-(--color-highlight)/40"
      }`}
    >
      {selected && <LuCheck className="h-3 w-3" />}
      <span>{extra.name}</span>
      <span className={selected ? "text-(--color-background)/80" : "text-(--color-text-main)/55"}>
        +{formatPrice(extra.price)}
      </span>
      {note && <span className="font-medium italic">Â· {note}</span>}
    </button>
  );
}

/**
 * "Build your own", driven entirely by `menu.meal_builder`:
 * base â†’ main â†’ pita type / bowl filling â†’ optional extras â†’ one cart line with a `build`.
 * @param {{
 *   menu: object,
 *   dietTagLegend?: object | null,
 *   cartItems: Array<object>,
 *   onAddToCart: (line: object) => { ok: boolean, conflict?: object },
 * }} props
 */
export default function MealBuilder({ menu, dietTagLegend = null, cartItems, onAddToCart }) {
  const { t } = useTranslation();
  const mealBuilder = menu?.meal_builder;
  const categories = menu?.categories;

  const [baseId, setBaseId] = useState(null);
  const [mainId, setMainId] = useState(null);
  const [pitaVariantId, setPitaVariantId] = useState(null);
  const [bowlBaseId, setBowlBaseId] = useState(null);
  const [addonIds, setAddonIds] = useState([]);
  const [sauceIds, setSauceIds] = useState([]);
  const [added, setAdded] = useState(false);
  const [conflictMessage, setConflictMessage] = useState("");
  const addedTimer = useRef(null);

  useEffect(() => () => clearTimeout(addedTimer.current), []);

  if (!mealBuilder) return null;

  const bases = mealBuilder.step_1?.bases || [];
  const mains = mealBuilder.step_2?.mains || [];
  const addons = mealBuilder.step_3?.addons || [];
  const sauces = mealBuilder.step_3?.extra_sauces || [];

  // A main is orderable on a base only when its finished dish product is available here
  const isMainAvailable = (main, forBaseId) => {
    const product = findBuildProduct(categories, getComposed(main, forBaseId)?.id);
    return Boolean(product) && isAvailable(product);
  };

  const selectedMain = mains.find(m => m.id === mainId) || null;
  const composed = getComposed(selectedMain, baseId);
  const pitaVariants = baseId === "pita" ? composed?.variants || [] : [];
  const bowlOptions = baseId === "bowl" ? composed?.base_options || [] : [];
  const activePitaId = baseId === "pita" ? pickChoice(pitaVariants, pitaVariantId) : null;
  const activeBowlId = baseId === "bowl" ? pickChoice(bowlOptions, bowlBaseId) : null;

  const build = {
    base_id: baseId,
    main_id: mainId,
    pita_variant_id: activePitaId,
    bowl_base_id: activeBowlId,
    addon_ids: addonIds,
    sauce_ids: sauceIds,
  };
  const resolved = baseId && mainId ? resolveBuild(menu, build) : null;

  // Extras that are already their own line in the cart can't go into a build too
  const standaloneHandles = new Set(
    (cartItems || []).filter(item => !item.build && item.handle).map(item => item.handle)
  );

  function resetFeedback() {
    setConflictMessage("");
    setAdded(false);
  }

  /** Back to a fresh builder, ready for the next dish. */
  function resetSelections() {
    setBaseId(null);
    setMainId(null);
    setPitaVariantId(null);
    setBowlBaseId(null);
    setAddonIds([]);
    setSauceIds([]);
  }

  function selectBase(nextBaseId) {
    setBaseId(nextBaseId);
    setPitaVariantId(null);
    setBowlBaseId(null);
    if (selectedMain && !isMainAvailable(selectedMain, nextBaseId)) {
      setMainId(null);
    }
    resetFeedback();
  }

  function toggleExtra(setIds, id) {
    setIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
    resetFeedback();
  }

  function handleAdd() {
    if (!resolved?.orderable || added) return;
    const result = onAddToCart({
      product_id: resolved.product.id,
      variant_id: resolved.product.variant_id,
      title: resolved.title,
      unit_price: resolved.unitPrice,
      nutrition: resolved.nutrition,
      total_grams: resolved.totalGrams,
      build: normalizeBuild(build),
      selections: resolved.selections,
    });
    if (result?.ok === false) {
      setConflictMessage(formatExtraConflict(t, result.conflict));
      return;
    }
    resetSelections();
    setConflictMessage("");
    setAdded(true);
    clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => setAdded(false), 1200);
  }

  const summaryParts = resolved ? getSelectionsParts({ selections: resolved.selections }) : [];
  const hasExtras = addonIds.length + sauceIds.length > 0;

  let blockingMessage = "";
  if (!baseId || !mainId) {
    blockingMessage = t("builder.pick_base_and_main", {
      defaultValue: "Pick a base and a main to see the price and nutrition.",
    });
  } else if (resolved && resolved.unavailableNames.length > 0) {
    blockingMessage = t("builder.unavailable_choices", {
      names: resolved.unavailableNames.join(", "),
      defaultValue: "Not available right now: {{names}}. Please change your choice.",
    });
  } else if (resolved && !resolved.complete) {
    blockingMessage = t("builder.complete_choices", {
      defaultValue: "Complete your choices to add this dish.",
    });
  }

  return (
    <div className="@container">
      <div className="grid items-start gap-4 @3xl:grid-cols-[minmax(0,1fr)_18.5rem] @3xl:gap-5 @4xl:grid-cols-[minmax(0,1fr)_20rem] @4xl:gap-6">
        <div className="min-w-0 space-y-4">
          {/* Step 1: base */}
          <Step number={1} title={mealBuilder.step_1?.name}>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,11rem),1fr))] gap-2 @lg:gap-2.5">
              {bases.map(base => {
                const fromPrice = getBaseFromPrice(mealBuilder, base.id);
                const available = isAvailable(base);
                return (
                  <ChoiceCard
                    key={base.id}
                    selected={baseId === base.id}
                    disabled={!available && baseId !== base.id}
                    onClick={() => selectBase(base.id)}
                    title={base.name}
                    description={base.description}
                    price={
                      fromPrice != null
                        ? `${t("dish.from_price", { defaultValue: "from" })} ${formatPrice(fromPrice)}`
                        : null
                    }
                    note={available ? null : t("dish.unavailable", { defaultValue: "Unavailable" })}
                  />
                );
              })}
            </div>
          </Step>

          {/* Step 2: main, then pita type or bowl filling */}
          <Step
            number={2}
            title={mealBuilder.step_2?.name}
            subtitle={mealBuilder.step_2?.description}
          >
            {!baseId ? (
              <p className="m-0 text-xs text-(--color-text-main)/60">
                {t("builder.pick_base_first", { defaultValue: "Pick a base first." })}
              </p>
            ) : (
              <>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-2 @lg:gap-2.5">
                  {mains.map(main => {
                    const available = isMainAvailable(main, baseId);
                    const mainComposed = getComposed(main, baseId);
                    return (
                      <ChoiceCard
                        key={main.id}
                        selected={mainId === main.id}
                        disabled={!available && mainId !== main.id}
                        onClick={() => {
                          setMainId(main.id);
                          resetFeedback();
                        }}
                        title={main.name}
                        description={main.description}
                        price={formatPrice(mainComposed?.price ?? main.prices?.[baseId])}
                        note={
                          available ? null : t("dish.unavailable", { defaultValue: "Unavailable" })
                        }
                      />
                    );
                  })}
                </div>

                {selectedMain && baseId === "pita" && pitaVariants.length > 0 && (
                  <div className="mt-4 border-t border-(--color-highlight)/10 pt-3.5">
                    <p className="m-0 mb-2 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
                      {t("builder.pita_type", { defaultValue: "Pita type" })}
                    </p>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-2 @lg:gap-2.5">
                      {pitaVariants.map(variant => (
                        <ChoiceCard
                          key={variant.id}
                          selected={activePitaId === variant.id}
                          disabled={!isAvailable(variant)}
                          onClick={() => {
                            setPitaVariantId(variant.id);
                            resetFeedback();
                          }}
                          title={variant.name}
                          note={
                            isAvailable(variant)
                              ? null
                              : t("dish.unavailable", { defaultValue: "Unavailable" })
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}

                {selectedMain && baseId === "bowl" && bowlOptions.length > 0 && (
                  <div className="mt-4 border-t border-(--color-highlight)/10 pt-3.5">
                    <p className="m-0 mb-2 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
                      {t("builder.bowl_filling", { defaultValue: "Bowl filling" })}
                    </p>
                    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2 @lg:gap-2.5">
                      {bowlOptions.map(option => (
                        <ChoiceCard
                          key={option.id}
                          selected={activeBowlId === option.id}
                          disabled={!isAvailable(option)}
                          onClick={() => {
                            setBowlBaseId(option.id);
                            resetFeedback();
                          }}
                          title={option.label}
                          price={
                            Number(option.surcharge) > 0
                              ? `+${formatPrice(option.surcharge)}`
                              : null
                          }
                          note={
                            isAvailable(option)
                              ? null
                              : t("dish.unavailable", { defaultValue: "Unavailable" })
                          }
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </Step>

          {/* Step 3: optional extras */}
          <Step
            number={3}
            title={mealBuilder.step_3?.name}
            subtitle={t("builder.optional", { defaultValue: "Optional" })}
          >
            {[
              {
                key: "addons",
                label: t("builder.addons", { defaultValue: "Add-ons" }),
                items: addons,
                ids: addonIds,
                setIds: setAddonIds,
              },
              {
                key: "sauces",
                label: t("builder.sauces", { defaultValue: "Extra sauces" }),
                items: sauces,
                ids: sauceIds,
                setIds: setSauceIds,
              },
            ].map(group =>
              group.items.length ? (
                <div
                  key={group.key}
                  className="mb-4 border-t border-(--color-highlight)/10 pt-3.5 first:border-t-0 first:pt-0 last:mb-0"
                >
                  <p className="m-0 mb-2 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
                    {group.label}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map(extra => {
                      const selected = group.ids.includes(extra.id);
                      const inCart = standaloneHandles.has(extra.id);
                      const available = isAvailable(extra);
                      const note = !available
                        ? t("dish.unavailable", { defaultValue: "Unavailable" })
                        : inCart
                          ? t("builder.in_cart", { defaultValue: "in your cart" })
                          : null;
                      return (
                        <ExtraChip
                          key={extra.id}
                          extra={extra}
                          selected={selected}
                          disabled={!selected && (!available || inCart)}
                          note={note}
                          onToggle={() => toggleExtra(group.setIds, extra.id)}
                        />
                      );
                    })}
                  </div>
                </div>
              ) : null
            )}
          </Step>
        </div>

        {/* Summary */}
        <aside className="h-fit space-y-3.5 rounded-2xl border border-(--color-highlight)/20 bg-(--color-background)/90 p-4 shadow-[0_12px_28px_rgba(176,18,79,0.1)] @md:p-5 @3xl:sticky @3xl:top-28 @3xl:max-h-[calc(100dvh-8rem)] @3xl:overflow-y-auto">
          <div className="flex items-start justify-between gap-3 border-b border-(--color-highlight)/12 pb-3">
            <div className="min-w-0">
              <p className="m-0 text-[0.7rem] font-bold uppercase tracking-wider text-(--color-highlight)">
                {mealBuilder.name || t("builder.your_dish", { defaultValue: "Your dish" })}
              </p>
              <p className="m-0 mt-0.5 text-base font-bold text-(--color-text-main)">
                {resolved?.title || t("builder.your_dish", { defaultValue: "Your dish" })}
              </p>
              {summaryParts.length > 0 && (
                <p className="m-0 mt-0.5 text-xs font-medium text-(--color-text-main)/60">
                  {summaryParts.join(" Â· ")}
                </p>
              )}
            </div>
            {resolved?.unitPrice != null && (
              <span className="shrink-0 text-lg font-bold text-(--color-highlight)">
                {formatPrice(resolved.unitPrice)}
              </span>
            )}
          </div>

          {resolved && (
            <NutritionSummary
              nutrition={resolved.nutrition}
              title={t("dish.nutrition", { defaultValue: "Nutrition" })}
              totalGrams={resolved.totalGrams}
              showExtrasNote={hasExtras}
            />
          )}

          {resolved?.dish && <DietTagChips source={resolved.dish} legend={dietTagLegend} />}

          {(conflictMessage || blockingMessage) && (
            <p
              role={conflictMessage ? "alert" : undefined}
              className={`m-0 flex items-start gap-1.5 rounded-xl p-2.5 text-xs font-medium ${
                conflictMessage || resolved?.unavailableNames.length
                  ? "border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                  : "bg-(--color-component-background)/40 text-(--color-text-main)/70"
              }`}
            >
              <LuCircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{conflictMessage || blockingMessage}</span>
            </p>
          )}

          <button
            id="meal-builder-add-to-cart"
            type="button"
            disabled={!resolved?.orderable || added}
            onClick={handleAdd}
            className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed ${
              added
                ? "bg-green-600 text-white shadow-[0_4px_12px_rgba(22,163,74,0.25)]"
                : "bg-(--color-highlight) text-(--color-background) shadow-[0_6px_16px_rgba(176,18,79,0.22)] hover:opacity-90 disabled:opacity-50 disabled:shadow-none"
            }`}
          >
            {added ? (
              <>
                <LuCheck className="h-4 w-4 shrink-0" />
                <span>{t("cart.added", { defaultValue: "Added!" })}</span>
              </>
            ) : (
              <>
                <LuShoppingCart className="h-4 w-4 shrink-0" />
                <span>{t("cart.add_to_cart", { defaultValue: "Add to cart" })}</span>
              </>
            )}
          </button>
        </aside>
      </div>
    </div>
  );
}
