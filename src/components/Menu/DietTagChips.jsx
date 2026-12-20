import { useTranslation } from "../../translations/en";
import {
  LuInfo,
  LuLeaf,
  LuSalad,
  LuDrumstick,
  LuBadgeCheck,
  LuWheat,
  LuWheatOff,
  LuMilk,
  LuEgg,
  LuFlower2,
} from "react-icons/lu";

const TAG_ICONS = {
  vegan: LuLeaf,
  vegetarian: LuSalad,
  meat: LuDrumstick,
  halal: LuBadgeCheck,
  gluten: LuWheat,
  gluten_free: LuWheatOff,
  dairy: LuMilk,
  egg: LuEgg,
  sesame: LuFlower2,
};

/** Tag ids of a dish in diet â†’ faith â†’ allergen order. Any of the arrays can be null. */
function getDietTagIds(source, legend) {
  const ids = [
    ...(source?.diet || []),
    ...(source?.faith || []),
    ...(source?.allergens || []),
    ...(source?.tags || []),
  ];
  return [...new Set(ids)].filter(id => !legend || legend[id]);
}

/**
 * Diet, faith and allergen chips for a menu item, a composed build or an extra.
 * @param {{ source: object | null, legend?: Record<string, { id: string, kind: string }> | null }} props
 */
export default function DietTagChips({ source, legend = null }) {
  const { t } = useTranslation();
  const tagIds = getDietTagIds(source, legend);
  if (!tagIds.length) return null;

  return (
    <div className="rounded-xl sm:rounded-2xl border border-(--color-highlight)/15 bg-(--color-component-background)/25 p-3 sm:p-4">
      <p className="mb-2 text-[0.7rem] sm:text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
        {t("dish.dietary_and_allergens", { defaultValue: "Allergens & dietary" })}
      </p>
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {tagIds.map(tagId => {
          const Icon = TAG_ICONS[tagId] || LuInfo;
          return (
            <span
              key={tagId}
              data-kind={legend?.[tagId]?.kind}
              className="inline-flex items-center gap-1 rounded-full border border-(--color-highlight)/20 bg-(--color-background)/80 px-2 py-1 text-[0.68rem] sm:text-xs font-semibold text-(--color-text-main)"
            >
              <Icon className="h-3.5 w-3.5 text-(--color-highlight) shrink-0" />
              {t(`dish.tags.${tagId}`, { defaultValue: tagId.replace(/_/g, " ") })}
            </span>
          );
        })}
      </div>
      <p className="mt-2 m-0 text-[0.65rem] sm:text-[0.7rem] leading-relaxed text-(--color-text-main)/55">
        {t("dish.tags_disclaimer", {
          defaultValue: "Indicative only. Ask staff if you have a severe allergy.",
        })}
      </p>
    </div>
  );
}
