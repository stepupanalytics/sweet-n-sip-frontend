/**
 * Mima menu — nutrition data, normalized.
 * Source: 260616_Voedingswaarde_Mima__v3.xlsx (sheet: "Gerechten")
 *
 * Design:
 *  - `ingredients` is the single source of truth: every component (Hummus, Tarator,
 *    Grilled chicken, ...) is defined ONCE, with its nutrition per 100 g/ml.
 *  - `dishes` (Flatbreads + Pita's) and `bowls` (build-your-own bowls) only store
 *    REFERENCES to ingredients (id + grams used). Nothing nutritional is duplicated.
 *  - Every dish/bowl's total nutrition is *computed* from those references via
 *    `calculateNutrition()`, not hand-typed — change one ingredient and every dish
 *    that uses it recalculates correctly.
 *
 * Data quality note: in the source file, "Aubergine" and "Cauliflower" are used with
 * a slightly larger gram label in Bowls (80g / 110g) than in Flatbreads/Pita's
 * (70g / 100g) but keep the *same* nutrition figure both times — i.e. the original
 * sheet didn't scale them. This file treats both as one consistent per-100g rate
 * (taken from the Flatbreads/Pita's figure, which also matches their dedicated
 * recipe sheets), so recomputed Bowl totals for those two toppings differ by a few
 * kcal from the original workbook. Everything else reproduces the source exactly.
 *
 * Mezze: present as an empty category in the source — no items were defined there yet.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fat: number;
  saturatedFat: number;
  fiber: number;
  salt: number;
}

export type DietTagId =
  | "vegan"
  | "vegetarian"
  | "meat"
  | "halal"
  | "gluten"
  | "gluten_free"
  | "dairy"
  | "egg"
  | "sesame";

export const dietTags: Record<DietTagId, { id: DietTagId; kind: "diet" | "faith" | "allergen" }> = {
  vegan: { id: "vegan", kind: "diet" },
  vegetarian: { id: "vegetarian", kind: "diet" },
  meat: { id: "meat", kind: "diet" },
  halal: { id: "halal", kind: "faith" },
  gluten: { id: "gluten", kind: "allergen" },
  gluten_free: { id: "gluten_free", kind: "allergen" },
  dairy: { id: "dairy", kind: "allergen" },
  egg: { id: "egg", kind: "allergen" },
  sesame: { id: "sesame", kind: "allergen" },
};

export interface Ingredient {
  id: string;
  name: string;
  unit: "g";
  /** Nutrition per 100 g of this ingredient. */
  nutritionPer100: Nutrition;
}

export interface DishIngredient {
  /** Key into `ingredients`. */
  ingredientId: string;
  /** Grams of this ingredient actually used. */
  grams: number;
  /** Original human-readable portion, e.g. "1 spoon", "4 pcs" — for display only. */
  quantity?: string;
}

export interface Dish {
  id: string;
  name: string;
  category: "Flatbreads" | "Pita's";
  ingredients: DishIngredient[];
  totalGrams: number;
  nutrition: Nutrition;
  tags: DietTagId[];
}

export interface BowlBaseOption {
  id: string;
  label: string;
  /** The base-only ingredients added for this option (e.g. hummus 100g + lettuce 40g). */
  components: DishIngredient[];
  /** Extra cost on top of the bowl protein price. */
  surcharge: number;
  /** Protein price + surcharge. */
  price: number;
  /** Toppings + this base combined. */
  totalGrams: number;
  nutrition: Nutrition;
  tags: DietTagId[];
}

export interface Bowl {
  id: string;
  name: string;
  category: "Bowls";
  /** Fixed toppings for this bowl (protein + extras) — base not chosen yet. */
  toppings: DishIngredient[];
  toppingsGrams: number;
  toppingsNutrition: Nutrition;
  /** Pick one: full nutrition for toppings + that base choice. */
  baseOptions: BowlBaseOption[];
}

// ---------------------------------------------------------------------------
// Ingredients — the single source of truth for nutrition, keyed by id.
// Values are per 100 g, taken/derived from the workbook's own recipe sheets.
// ---------------------------------------------------------------------------

export const ingredients: Record<string, Ingredient> = {
  flatbread: {
    id: "flatbread",
    name: "Flatbread",
    unit: "g",
    nutritionPer100: {
      calories: 238.0,
      protein: 8.2,
      carbs: 59.5,
      sugar: 4.48,
      fat: 1.27,
      saturatedFat: 0.3,
      fiber: 2.61,
      salt: 0.8,
    },
  },
  pita: {
    id: "pita",
    name: "Pita",
    unit: "g",
    nutritionPer100: {
      calories: 221.0,
      protein: 7.5,
      carbs: 43.0,
      sugar: 1.9,
      fat: 1.2,
      saturatedFat: 0.3,
      fiber: 4.0,
      salt: 1.4,
    },
  },
  hummus: {
    id: "hummus",
    name: "Hummus",
    unit: "g",
    nutritionPer100: {
      calories: 202.03,
      protein: 9.58,
      carbs: 10.77,
      sugar: 1.68,
      fat: 15.26,
      saturatedFat: 2.35,
      fiber: 6.84,
      salt: 2.85,
    },
  },
  "medi-salad": {
    id: "medi-salad",
    name: "Medi salad",
    unit: "g",
    nutritionPer100: {
      calories: 18.52,
      protein: 0.91,
      carbs: 2.17,
      sugar: 2.15,
      fat: 0.44,
      saturatedFat: 0.1,
      fiber: 1.11,
      salt: 0.0,
    },
  },
  "pickled-onion": {
    id: "pickled-onion",
    name: "Pickled onion",
    unit: "g",
    nutritionPer100: {
      calories: 35.61,
      protein: 1.13,
      carbs: 6.28,
      sugar: 4.87,
      fat: 0.09,
      saturatedFat: 0.0,
      fiber: 2.06,
      salt: 0.18,
    },
  },
  "pickled-cabbage": {
    id: "pickled-cabbage",
    name: "Pickled cabbage",
    unit: "g",
    nutritionPer100: {
      calories: 26.26,
      protein: 1.87,
      carbs: 2.91,
      sugar: 2.91,
      fat: 0.0,
      saturatedFat: 0.0,
      fiber: 3.37,
      salt: 0.16,
    },
  },
  tzatziki: {
    id: "tzatziki",
    name: "Tzatziki",
    unit: "g",
    nutritionPer100: {
      calories: 6.38,
      protein: 22.17,
      carbs: 11.1,
      sugar: 7.72,
      fat: 2.93,
      saturatedFat: 9.0,
      fiber: 0.03,
      salt: 0.0,
    },
  },
  "grilled-chicken": {
    id: "grilled-chicken",
    name: "Grilled chicken",
    unit: "g",
    nutritionPer100: {
      calories: 227.0,
      protein: 28.8,
      carbs: 0.0,
      sugar: 0.0,
      fat: 12.0,
      saturatedFat: 3.3,
      fiber: 1.1,
      salt: 0.81,
    },
  },
  falafel: {
    id: "falafel",
    name: "Falafel",
    unit: "g",
    nutritionPer100: {
      calories: 270.0,
      protein: 8.33,
      carbs: 15.83,
      sugar: 1.67,
      fat: 18.33,
      saturatedFat: 1.83,
      fiber: 6.67,
      salt: 1.67,
    },
  },
  tarator: {
    id: "tarator",
    name: "Tarator",
    unit: "g",
    nutritionPer100: {
      calories: 295.05,
      protein: 12.86,
      carbs: 4.54,
      sugar: 0.01,
      fat: 32.62,
      saturatedFat: 5.11,
      fiber: 4.82,
      salt: 0.44,
    },
  },
  egg: {
    id: "egg",
    name: "Egg",
    unit: "g",
    nutritionPer100: {
      calories: 125.0,
      protein: 12.2,
      carbs: 0.0,
      sugar: 0.0,
      fat: 8.5,
      saturatedFat: 2.8,
      fiber: 0.0,
      salt: 0.38,
    },
  },
  aubergine: {
    id: "aubergine",
    name: "Aubergine",
    unit: "g",
    nutritionPer100: {
      calories: 212.86,
      protein: 2.86,
      carbs: 6.43,
      sugar: 5.14,
      fat: 17.14,
      saturatedFat: 1.86,
      fiber: 7.86,
      salt: 1.71,
    },
  },
  amba: {
    id: "amba",
    name: "Amba",
    unit: "g",
    nutritionPer100: {
      calories: 92.78,
      protein: 0.78,
      carbs: 10.68,
      sugar: 9.3,
      fat: 4.76,
      saturatedFat: 0.6,
      fiber: 1.23,
      salt: 0.76,
    },
  },
  cauliflower: {
    id: "cauliflower",
    name: "Cauliflower",
    unit: "g",
    nutritionPer100: {
      calories: 219.0,
      protein: 3.2,
      carbs: 9.8,
      sugar: 3.4,
      fat: 18.0,
      saturatedFat: 1.8,
      fiber: 4.5,
      salt: 0.87,
    },
  },
  "pomegranate-seeds": {
    id: "pomegranate-seeds",
    name: "Pomegranate seeds",
    unit: "g",
    nutritionPer100: {
      calories: 91.0,
      protein: 1.0,
      carbs: 17.0,
      sugar: 0.0,
      fat: 1.0,
      saturatedFat: 0.0,
      fiber: 3.4,
      salt: 0.0,
    },
  },
  parsley: {
    id: "parsley",
    name: "Parsley",
    unit: "g",
    nutritionPer100: {
      calories: 30.0,
      protein: 4.0,
      carbs: 1.0,
      sugar: 0.0,
      fat: 0.0,
      saturatedFat: 0.0,
      fiber: 5.0,
      salt: 0.1,
    },
  },
  lettuce: {
    id: "lettuce",
    name: "Lettuce",
    unit: "g",
    nutritionPer100: {
      calories: 16.0,
      protein: 1.3,
      carbs: 1.2,
      sugar: 1.0,
      fat: 0.3,
      saturatedFat: 0.0,
      fiber: 1.3,
      salt: 0.03,
    },
  },
  mudardara: {
    id: "mudardara",
    name: "Mudardara",
    unit: "g",
    nutritionPer100: {
      calories: 142.36,
      protein: 5.66,
      carbs: 21.38,
      sugar: 0.35,
      fat: 2.36,
      saturatedFat: 0.33,
      fiber: 5.27,
      salt: 0.43,
    },
  },
};

// ---------------------------------------------------------------------------
// Nutrition math — scale, sum, and round. This is what makes `ingredients`
// the single source of truth: dish/bowl totals are derived, never hardcoded.
// ---------------------------------------------------------------------------

const ZERO: Nutrition = {
  calories: 0,
  protein: 0,
  carbs: 0,
  sugar: 0,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0,
};

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function roundNutrition(n: Nutrition): Nutrition {
  return {
    calories: round(n.calories, 0),
    protein: round(n.protein, 1),
    carbs: round(n.carbs, 1),
    sugar: round(n.sugar, 1),
    fat: round(n.fat, 1),
    saturatedFat: round(n.saturatedFat, 1),
    fiber: round(n.fiber, 1),
    salt: round(n.salt, 2),
  };
}

function scale(per100: Nutrition, grams: number): Nutrition {
  const f = grams / 100;
  return {
    calories: per100.calories * f,
    protein: per100.protein * f,
    carbs: per100.carbs * f,
    sugar: per100.sugar * f,
    fat: per100.fat * f,
    saturatedFat: per100.saturatedFat * f,
    fiber: per100.fiber * f,
    salt: per100.salt * f,
  };
}

function add(a: Nutrition, b: Nutrition): Nutrition {
  return {
    calories: a.calories + b.calories,
    protein: a.protein + b.protein,
    carbs: a.carbs + b.carbs,
    sugar: a.sugar + b.sugar,
    fat: a.fat + b.fat,
    saturatedFat: a.saturatedFat + b.saturatedFat,
    fiber: a.fiber + b.fiber,
    salt: a.salt + b.salt,
  };
}

/** Sums the nutrition of a list of ingredient references, looked up in `ingredients`. */
export function calculateNutrition(refs: DishIngredient[]): Nutrition {
  const total = refs.reduce((acc, ref) => {
    const ingredient = ingredients[ref.ingredientId];
    if (!ingredient) {
      throw new Error(`Unknown ingredient id: "${ref.ingredientId}"`);
    }
    return add(acc, scale(ingredient.nutritionPer100, ref.grams));
  }, ZERO);
  return roundNutrition(total);
}

export function totalGrams(refs: DishIngredient[]): number {
  return refs.reduce((sum, ref) => sum + ref.grams, 0);
}

function makeDish(
  id: string,
  name: string,
  category: Dish["category"],
  ingredientRefs: DishIngredient[],
  tags: DietTagId[]
): Dish {
  return {
    id,
    name,
    category,
    ingredients: ingredientRefs,
    totalGrams: totalGrams(ingredientRefs),
    nutrition: calculateNutrition(ingredientRefs),
    tags,
  };
}

// ---------------------------------------------------------------------------
// Dishes — Flatbreads & Pita's. Each references ingredients by id + grams;
// `nutrition` below is computed, not typed in by hand.
// ---------------------------------------------------------------------------

export const dishes: Dish[] = [
  makeDish(
    "flatbread-chicken",
    "Chicken",
    "Flatbreads",
    [
      { ingredientId: "flatbread", grams: 70, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-onion", grams: 40, quantity: "1 pinch" },
      { ingredientId: "tzatziki", grams: 40, quantity: "1 ladle" },
      { ingredientId: "grilled-chicken", grams: 120, quantity: "1 scoop" },
    ],
    ["meat", "halal", "gluten", "dairy", "sesame"]
  ),
  makeDish(
    "flatbread-falafel",
    "Falafel",
    "Flatbreads",
    [
      { ingredientId: "flatbread", grams: 70, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 60, quantity: "1 pinch" },
      { ingredientId: "falafel", grams: 120, quantity: "4 pcs" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
    ],
    ["vegan", "gluten", "sesame"]
  ),
  makeDish(
    "flatbread-sabich",
    "Sabich",
    "Flatbreads",
    [
      { ingredientId: "flatbread", grams: 70, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 60, quantity: "1 pinch" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "amba", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "egg", grams: 60, quantity: "1" },
      { ingredientId: "aubergine", grams: 70, quantity: "1 scoop" },
    ],
    ["vegetarian", "gluten", "egg", "sesame"]
  ),
  makeDish(
    "flatbread-cauliflower",
    "Cauliflower",
    "Flatbreads",
    [
      { ingredientId: "flatbread", grams: 70, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 60, quantity: "1 pinch" },
      { ingredientId: "cauliflower", grams: 100, quantity: "1 scoop" },
      { ingredientId: "pomegranate-seeds", grams: 15, quantity: "Spoon" },
      { ingredientId: "parsley", grams: 1, quantity: "Sprinkle" },
    ],
    ["vegan", "gluten", "sesame"]
  ),
  makeDish(
    "pita-chicken",
    "Chicken",
    "Pita's",
    [
      { ingredientId: "pita", grams: 100, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-onion", grams: 40, quantity: "1 pinch" },
      { ingredientId: "tzatziki", grams: 40, quantity: "1 ladle" },
      { ingredientId: "grilled-chicken", grams: 120, quantity: "1 scoop" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "parsley", grams: 1, quantity: "1 pinch" },
    ],
    ["meat", "halal", "gluten", "dairy", "sesame"]
  ),
  makeDish(
    "pita-falafel",
    "Falafel",
    "Pita's",
    [
      { ingredientId: "pita", grams: 100, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 60, quantity: "1 pinch" },
      { ingredientId: "falafel", grams: 120, quantity: "4 pcs" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "parsley", grams: 1, quantity: "1 pinch" },
    ],
    ["vegan", "gluten", "sesame"]
  ),
  makeDish(
    "pita-sabich",
    "Sabich",
    "Pita's",
    [
      { ingredientId: "pita", grams: 100, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 60, quantity: "1 pinch" },
      { ingredientId: "egg", grams: 60, quantity: "1" },
      { ingredientId: "aubergine", grams: 70, quantity: "1 scoop" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "amba", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "parsley", grams: 1, quantity: "1 pinch" },
    ],
    ["vegetarian", "gluten", "egg", "sesame"]
  ),
  makeDish(
    "pita-cauliflower",
    "Cauliflower",
    "Pita's",
    [
      { ingredientId: "pita", grams: 100, quantity: "1" },
      { ingredientId: "hummus", grams: 50, quantity: "1 spoon" },
      { ingredientId: "medi-salad", grams: 100, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 60, quantity: "1 pinch" },
      { ingredientId: "cauliflower", grams: 100, quantity: "1 scoop" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "pomegranate-seeds", grams: 15, quantity: "1 spoon" },
      { ingredientId: "parsley", grams: 1, quantity: "1 pinch" },
    ],
    ["vegan", "gluten", "sesame"]
  ),
];

function getDishPrice(id: string, category: string): number {
  if (category === "Bowls") {
    if (id.includes("chicken")) return 14.5;
    if (id.includes("sabich")) return 13.95;
    return 13.5;
  }
  if (category === "Flatbreads") {
    if (id.includes("chicken")) return 12.5;
    if (id.includes("sabich")) return 11.95;
    return 11.5;
  }
  // Pita's
  if (id.includes("chicken")) return 10.95;
  if (id.includes("sabich")) return 10.5;
  return 9.95;
}

// ---------------------------------------------------------------------------
// Bowls — build-your-own: fixed toppings per protein + a choice of base.
// ---------------------------------------------------------------------------

/** Extra cost for each single-ingredient bowl base. Combos sum these values. */
export const bowlBaseSurcharges: Record<string, number> = {
  hummus: 2,
  lettuce: 1.5,
  mudardara: 2.5,
};

export function getBowlBaseSurcharge(comboId: string): number {
  return comboId.split("-").reduce((sum, part) => sum + (bowlBaseSurcharges[part] || 0), 0);
}

export const bowlBaseCombos: Record<
  string,
  { id: string; label: string; components: DishIngredient[] }
> = {
  hummus: {
    id: "hummus",
    label: "Hummus",
    components: [{ ingredientId: "hummus", grams: 150, quantity: "3 spoons" }],
  },
  lettuce: {
    id: "lettuce",
    label: "Lettuce",
    components: [{ ingredientId: "lettuce", grams: 70, quantity: "full bowl" }],
  },
  mudardara: {
    id: "mudardara",
    label: "Mudardara",
    components: [{ ingredientId: "mudardara", grams: 240, quantity: "2 scoops" }],
  },
  "hummus-lettuce": {
    id: "hummus-lettuce",
    label: "Hummus + Lettuce",
    components: [
      { ingredientId: "hummus", grams: 100, quantity: "2 spoons" },
      { ingredientId: "lettuce", grams: 40, quantity: "rest" },
    ],
  },
  "hummus-mudardara": {
    id: "hummus-mudardara",
    label: "Hummus + Mudardara",
    components: [
      { ingredientId: "hummus", grams: 100, quantity: "2 spoons" },
      { ingredientId: "mudardara", grams: 120, quantity: "1 scoop" },
    ],
  },
  "mudardara-lettuce": {
    id: "mudardara-lettuce",
    label: "Mudardara + Lettuce",
    components: [
      { ingredientId: "mudardara", grams: 120, quantity: "1 scoop" },
      { ingredientId: "lettuce", grams: 40, quantity: "rest" },
    ],
  },
};

function makeBowl(
  id: string,
  name: string,
  toppings: DishIngredient[],
  baseTags: Record<string, DietTagId[]>
): Bowl {
  const proteinPrice = getDishPrice(id, "Bowls");
  const baseOptions: BowlBaseOption[] = Object.values(bowlBaseCombos).map(combo => {
    const combined = [...toppings, ...combo.components];
    const surcharge = getBowlBaseSurcharge(combo.id);
    return {
      id: combo.id,
      label: combo.label,
      components: combo.components,
      surcharge,
      price: Number((proteinPrice + surcharge).toFixed(2)),
      totalGrams: totalGrams(combined),
      nutrition: calculateNutrition(combined),
      tags: baseTags[combo.id] ?? [],
    };
  });

  return {
    id,
    name,
    category: "Bowls",
    toppings,
    toppingsGrams: totalGrams(toppings),
    toppingsNutrition: calculateNutrition(toppings),
    baseOptions,
  };
}

export const bowls: Bowl[] = [
  makeBowl(
    "bowl-chicken",
    "Chicken",
    [
      { ingredientId: "medi-salad", grams: 110, quantity: "1 spoon" },
      { ingredientId: "pickled-onion", grams: 50, quantity: "1 pinch" },
      { ingredientId: "tzatziki", grams: 40, quantity: "1 ladle" },
      { ingredientId: "grilled-chicken", grams: 120, quantity: "1 scoop" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "parsley", grams: 2, quantity: "1 pinch" },
    ],
    {
      hummus: ["meat", "halal", "dairy", "sesame", "gluten_free"],
      lettuce: ["meat", "halal", "dairy", "sesame", "gluten_free"],
      mudardara: ["meat", "halal", "dairy", "sesame", "gluten_free"],
      "hummus-lettuce": ["meat", "halal", "dairy", "sesame", "gluten_free"],
      "hummus-mudardara": ["meat", "halal", "dairy", "sesame", "gluten_free"],
      "mudardara-lettuce": ["meat", "halal", "dairy", "sesame", "gluten_free"],
    }
  ),
  makeBowl(
    "bowl-falafel",
    "Falafel",
    [
      { ingredientId: "medi-salad", grams: 110, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 80, quantity: "1 pinch" },
      { ingredientId: "falafel", grams: 120, quantity: "4 pcs" },
      { ingredientId: "tarator", grams: 15, quantity: "1 drizzle" },
      { ingredientId: "parsley", grams: 2, quantity: "1 pinch" },
    ],
    {
      hummus: ["vegan", "gluten", "sesame"],
      lettuce: ["vegan", "gluten", "sesame"],
      mudardara: ["vegan", "gluten", "sesame"],
      "hummus-lettuce": ["vegan", "gluten", "sesame"],
      "hummus-mudardara": ["vegan", "gluten", "sesame"],
      "mudardara-lettuce": ["vegan", "gluten", "sesame"],
    }
  ),
  makeBowl(
    "bowl-sabich",
    "Sabich",
    [
      { ingredientId: "medi-salad", grams: 110, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 80, quantity: "1 pinch" },
      { ingredientId: "egg", grams: 60, quantity: "1" },
      { ingredientId: "aubergine", grams: 80, quantity: "1 scoop" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "amba", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "parsley", grams: 2, quantity: "1 pinch" },
    ],
    {
      hummus: ["vegetarian", "egg", "sesame", "gluten_free"],
      lettuce: ["vegetarian", "egg", "sesame", "gluten_free"],
      mudardara: ["vegetarian", "egg", "sesame", "gluten_free"],
      "hummus-lettuce": ["vegetarian", "egg", "sesame", "gluten_free"],
      "hummus-mudardara": ["vegetarian", "egg", "sesame", "gluten_free"],
      "mudardara-lettuce": ["vegetarian", "egg", "sesame", "gluten_free"],
    }
  ),
  makeBowl(
    "bowl-cauliflower",
    "Cauliflower",
    [
      { ingredientId: "medi-salad", grams: 110, quantity: "1 spoon" },
      { ingredientId: "pickled-cabbage", grams: 80, quantity: "1 pinch" },
      { ingredientId: "cauliflower", grams: 110, quantity: "1 scoop" },
      { ingredientId: "tarator", grams: 25, quantity: "1 drizzle" },
      { ingredientId: "pomegranate-seeds", grams: 15, quantity: "1 spoon" },
      { ingredientId: "parsley", grams: 2, quantity: "1 pinch" },
    ],
    {
      hummus: ["vegan", "sesame", "gluten_free"],
      lettuce: ["vegan", "sesame", "gluten_free"],
      mudardara: ["vegan", "sesame", "gluten_free"],
      "hummus-lettuce": ["vegan", "sesame", "gluten_free"],
      "hummus-mudardara": ["vegan", "sesame", "gluten_free"],
      "mudardara-lettuce": ["vegan", "sesame", "gluten_free"],
    }
  ),
];

// ---------------------------------------------------------------------------
// Mezze — empty in the source workbook; add dishes here the same way as above
// once they're defined, e.g. makeDish("mezze-baba-ganoush", "Baba Ganoush", ...).
// ---------------------------------------------------------------------------

export const mezze: Dish[] = [];

// ---------------------------------------------------------------------------
// Menu Items formatted for Store/Menu Category display
// ---------------------------------------------------------------------------

export const mimaMenuItems = [
  ...dishes.map(dish => ({
    id: dish.id,
    variant_id: dish.id,
    name: `${dish.name} ${dish.category === "Pita's" ? "Pita" : "Flatbread"}`,
    category: dish.category,
    price: getDishPrice(dish.id, dish.category),
    description:
      dish.category === "Flatbreads"
        ? `Fresh flatbread filled with ${dish.ingredients
            .map(i => ingredients[i.ingredientId]?.name || i.ingredientId)
            .filter(n => n !== "Flatbread")
            .join(", ")}.`
        : `Warm pita packed with ${dish.ingredients
            .map(i => ingredients[i.ingredientId]?.name || i.ingredientId)
            .filter(n => n !== "Pita")
            .join(", ")}.`,
    available: true,
    ingredients: dish.ingredients,
    totalGrams: dish.totalGrams,
    nutrition: dish.nutrition,
    tags: dish.tags,
    isMimaMenu: true,
  })),
  ...bowls.map(bowl => {
    const fromPrice = Math.min(...bowl.baseOptions.map(b => b.price));
    return {
      id: bowl.id,
      variant_id: bowl.id,
      name: `${bowl.name} Bowl`,
      category: bowl.category,
      price: fromPrice,
      priceIsFrom: true,
      description: `Generous Mediterranean bowl topped with ${bowl.toppings
        .map(i => ingredients[i.ingredientId]?.name || i.ingredientId)
        .join(", ")} and your choice of fresh base.`,
      available: true,
      ingredients: bowl.toppings,
      toppings: bowl.toppings,
      toppingsGrams: bowl.toppingsGrams,
      toppingsNutrition: bowl.toppingsNutrition,
      baseOptions: bowl.baseOptions,
      totalGrams: bowl.toppingsGrams,
      nutrition: bowl.toppingsNutrition,
      isMimaMenu: true,
    };
  }),
];

export const mimaMenuCategory = {
  id: "mima-menu",
  handle: "mima-menu",
  name: "Mima Menu",
  items: mimaMenuItems,
};

// ---------------------------------------------------------------------------
// Cart Nutrition Aggregator (safe for mixed old & new menu items)
// ---------------------------------------------------------------------------

export interface CartNutritionSummary {
  calories: number;
  protein: number;
  carbs: number;
  sugar: number;
  fat: number;
  saturatedFat: number;
  fiber: number;
  salt: number;
  totalGrams: number;
  hasData: boolean;
  itemCountWithNutrition: number;
}

export function calculateCartNutrition(
  cartItems: Array<{
    product_id?: string;
    variant_id?: string;
    title?: string;
    quantity?: number;
    base_id?: string;
  }> = []
): CartNutritionSummary {
  const zero: CartNutritionSummary = {
    calories: 0,
    protein: 0,
    carbs: 0,
    sugar: 0,
    fat: 0,
    saturatedFat: 0,
    fiber: 0,
    salt: 0,
    totalGrams: 0,
    hasData: false,
    itemCountWithNutrition: 0,
  };

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return zero;
  }

  const lookup = new Map<string, (typeof mimaMenuItems)[0]>();
  mimaMenuItems.forEach(item => {
    if (item.id) lookup.set(item.id, item);
    if (item.variant_id) lookup.set(item.variant_id, item);
    if (item.name) lookup.set(item.name.toLowerCase().trim(), item);
  });

  return cartItems.reduce((acc, cartItem) => {
    if (!cartItem) return acc;
    const matched =
      (cartItem.variant_id ? lookup.get(cartItem.variant_id) : undefined) ||
      (cartItem.product_id ? lookup.get(cartItem.product_id) : undefined) ||
      (cartItem.title ? lookup.get(cartItem.title.toLowerCase().trim()) : undefined);

    if (matched) {
      const qty = Math.max(1, Number(cartItem.quantity) || 1);
      const selectedBase =
        cartItem.base_id && "baseOptions" in matched
          ? matched.baseOptions.find((b: BowlBaseOption) => b.id === cartItem.base_id)
          : null;
      const n = selectedBase?.nutrition || matched.nutrition;
      const grams = Number(selectedBase?.totalGrams ?? matched.totalGrams) || 0;

      if (!n) return acc;

      return {
        calories: Math.round(acc.calories + (Number(n.calories) || 0) * qty),
        protein: Number((acc.protein + (Number(n.protein) || 0) * qty).toFixed(1)),
        carbs: Number((acc.carbs + (Number(n.carbs) || 0) * qty).toFixed(1)),
        sugar: Number((acc.sugar + (Number(n.sugar) || 0) * qty).toFixed(1)),
        fat: Number((acc.fat + (Number(n.fat) || 0) * qty).toFixed(1)),
        saturatedFat: Number((acc.saturatedFat + (Number(n.saturatedFat) || 0) * qty).toFixed(1)),
        fiber: Number((acc.fiber + (Number(n.fiber) || 0) * qty).toFixed(1)),
        salt: Number((acc.salt + (Number(n.salt) || 0) * qty).toFixed(2)),
        totalGrams: Math.round(acc.totalGrams + grams * qty),
        hasData: true,
        itemCountWithNutrition: acc.itemCountWithNutrition + qty,
      };
    }
    return acc;
  }, zero);
}

// ---------------------------------------------------------------------------
// Everything together
// ---------------------------------------------------------------------------

const mimaMenu = {
  restaurant: "Mima",
  ingredients,
  dietTags,
  dishes,
  bowlBaseCombos,
  bowls,
  mezze,
  mimaMenuItems,
  mimaMenuCategory,
  calculateCartNutrition,
};

export default mimaMenu;
