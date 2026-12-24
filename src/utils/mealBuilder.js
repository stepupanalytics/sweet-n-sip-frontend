/**
 * "Build your own" helpers. Every function reads the `GET /store/menu` response, so choices,
 * prices, nutrition and availability always come from the backend.
 */

/** Backend handles for the build category ("build-your-own" on older menu imports). */
const BUILD_CATEGORY_HANDLES = ["build-your-meal", "build-your-own"];

export function isBuildCategory(category) {
  return BUILD_CATEGORY_HANDLES.includes(category?.handle);
}

/** A missing `available` flag means available. */
export function isAvailable(choice) {
  return choice?.available !== false;
}

/** Title-cases category names that come back all lowercase (e.g. "build your own"). */
export function formatCategoryName(name) {
  if (!name || name !== name.toLowerCase()) return name || "";
  return name.replace(/(^|\s)(\S)/g, (_, space, letter) => space + letter.toUpperCase());
}

export function getBuildCategory(categories) {
  return (categories || []).find(isBuildCategory) || null;
}

/** The finished dish product for `main.composed[base].id`: its id/variant_id go to checkout. */
export function findBuildProduct(categories, composedId) {
  if (!composedId) return null;
  return getBuildCategory(categories)?.items?.find(i => i.handle === composedId) || null;
}

export function getComposed(main, baseId) {
  return (baseId && main?.composed?.[baseId]) || null;
}

/** Lowest dish price for a base across all mains, for the "from €X" label. */
export function getBaseFromPrice(mealBuilder, baseId) {
  const prices = (mealBuilder?.step_2?.mains || [])
    .map(main => Number(main.prices?.[baseId]))
    .filter(price => Number.isFinite(price));
  return prices.length ? Math.min(...prices) : null;
}

/**
 * Canonical build: sorted extras, and pita/bowl ids only where they apply (never null).
 * This is both the cart identity and the checkout `build` body.
 */
export function normalizeBuild(build) {
  if (!build?.base_id || !build?.main_id) return null;
  const normalized = {
    base_id: build.base_id,
    main_id: build.main_id,
    addon_ids: [...(build.addon_ids || [])].sort(),
    sauce_ids: [...(build.sauce_ids || [])].sort(),
  };
  if (build.base_id === "pita" && build.pita_variant_id) {
    normalized.pita_variant_id = build.pita_variant_id;
  }
  if (build.base_id === "bowl" && build.bowl_base_id) {
    normalized.bowl_base_id = build.bowl_base_id;
  }
  return normalized;
}

/**
 * Resolves a build against the menu: the product to send, the price (doc 2.2), the nutrition
 * (doc 2.3, extras never added) and which choices are unavailable (doc 1.3).
 */
export function resolveBuild(menu, build) {
  const mealBuilder = menu?.meal_builder;
  const categories = menu?.categories;

  const base = mealBuilder?.step_1?.bases?.find(b => b.id === build?.base_id) || null;
  const main = mealBuilder?.step_2?.mains?.find(m => m.id === build?.main_id) || null;
  const composed = base ? getComposed(main, base.id) : null;
  const product = composed ? findBuildProduct(categories, composed.id) : null;

  const pitaVariant =
    base?.id === "pita"
      ? composed?.variants?.find(v => v.id === build?.pita_variant_id) || null
      : null;
  const bowlOption =
    base?.id === "bowl"
      ? composed?.base_options?.find(o => o.id === build?.bowl_base_id) || null
      : null;

  const addonIds = build?.addon_ids || [];
  const sauceIds = build?.sauce_ids || [];
  const addons = addonIds
    .map(id => mealBuilder?.step_3?.addons?.find(a => a.id === id))
    .filter(Boolean);
  const sauces = sauceIds
    .map(id => mealBuilder?.step_3?.extra_sauces?.find(s => s.id === id))
    .filter(Boolean);

  // The object that carries this dish's nutrition, grams and diet tags.
  const dish = base?.id === "pita" ? pitaVariant : base?.id === "bowl" ? bowlOption : composed;

  const complete = Boolean(
    base &&
    main &&
    composed &&
    product &&
    (base.id !== "pita" || pitaVariant) &&
    (base.id !== "bowl" || bowlOption) &&
    addons.length === addonIds.length &&
    sauces.length === sauceIds.length
  );

  const unavailableNames = [];
  if (base && !isAvailable(base)) unavailableNames.push(base.name);
  if (composed && (!product || !isAvailable(product))) {
    unavailableNames.push(product?.name || main?.name);
  }
  if (pitaVariant && !isAvailable(pitaVariant)) unavailableNames.push(pitaVariant.name);
  if (bowlOption && !isAvailable(bowlOption)) unavailableNames.push(bowlOption.label);
  [...addons, ...sauces].forEach(extra => {
    if (!isAvailable(extra)) unavailableNames.push(extra.name);
  });

  const dishPrice = base?.id === "bowl" ? (bowlOption?.price ?? composed?.price) : composed?.price;
  const extrasPrice = [...addons, ...sauces].reduce((sum, e) => sum + (Number(e.price) || 0), 0);
  const unitPrice = dishPrice == null ? null : Number(dishPrice) + extrasPrice;

  return {
    base,
    main,
    composed,
    product,
    pitaVariant,
    bowlOption,
    addons,
    sauces,
    dish,
    unitPrice,
    nutrition: dish?.nutrition || null,
    totalGrams: dish?.total_grams ?? null,
    title: product?.name || [main?.name, base?.name].filter(Boolean).join(" "),
    selections: {
      base: base?.name || null,
      pita_variant: pitaVariant?.name || null,
      bowl_base: bowlOption?.label || null,
      main: main?.name || null,
      addons: addons.map(a => a.name),
      sauces: sauces.map(s => s.name),
    },
    complete,
    unavailableNames,
    orderable: complete && unavailableNames.length === 0,
  };
}

/** Guest-facing text for a conflict returned by `getExtraConflict`. */
export function formatExtraConflict(t, conflict) {
  if (!conflict) return "";
  if (conflict.kind === "max_quantity") {
    return t("cart.max_quantity", {
      max: 20,
      defaultValue: "You can order up to {{max}} of each item, with or without extras.",
    });
  }
  const params = { extra: conflict.extraName, dish: conflict.dishTitle };
  return conflict.kind === "extra_in_build"
    ? t("cart.extra_in_build", {
        ...params,
        defaultValue: "{{extra}} is already on your {{dish}}.",
      })
    : t("cart.extra_is_line", {
        ...params,
        defaultValue:
          "{{extra}} is already in your cart as its own item. Remove it to add it to your {{dish}}.",
      });
}

/**
 * An extra can't be both inside a build and its own line in the same order.
 * Returns the clash `newLine` would create with `cartItems`, or null.
 * @returns {{ kind: "extra_in_build" | "extra_is_line", extraName: string, dishTitle: string } | null}
 */
export function getExtraConflict(cartItems, newLine) {
  const items = cartItems || [];

  if (newLine?.build) {
    const extraIds = new Set([
      ...(newLine.build.addon_ids || []),
      ...(newLine.build.sauce_ids || []),
    ]);
    const clash = items.find(item => !item.build && item.handle && extraIds.has(item.handle));
    return clash
      ? { kind: "extra_is_line", extraName: clash.title, dishTitle: newLine.title }
      : null;
  }

  if (newLine?.handle) {
    const clash = items.find(
      item =>
        item.build &&
        [...(item.build.addon_ids || []), ...(item.build.sauce_ids || [])].includes(newLine.handle)
    );
    return clash
      ? { kind: "extra_in_build", extraName: newLine.title, dishTitle: clash.title }
      : null;
  }

  return null;
}
