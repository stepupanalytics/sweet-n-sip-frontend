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
 * Mezze, soup, dessert, drinks, and add-ons are priced from the restaurant menu.
 * Where that menu overlaps a workbook recipe, the recipe, grams, and nutrition stay.
 * Sold portions that are not in the workbook keep nutrition null.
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
  /** Customer-facing note. Does not change nutrition. */
  description?: string;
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
  "wholewheat-pita": {
    id: "wholewheat-pita",
    name: "Wholewheat pita",
    unit: "g",
    description:
      "Wholewheat pita. Nutrition is USDA whole-wheat pita, not the workbook sourdough pita.",
    nutritionPer100: {
      calories: 262,
      protein: 9.8,
      carbs: 55.9,
      sugar: 2.9,
      fat: 1.7,
      saturatedFat: 0.2,
      fiber: 6.1,
      salt: 1.05,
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
    description: "Served with Mediterranean dressing",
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
    description: "Mix of lentils and bulgur",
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
  const chicken = id.includes("chicken");
  if (category === "Bowls") return chicken ? 14.5 : 13.5;
  if (category === "Flatbreads") return chicken ? 11.5 : 10.5;
  // Pita's — regular and wholewheat share this price.
  return chicken ? 12.5 : 11.5;
}

// ---------------------------------------------------------------------------
// Bowls — build-your-own: fixed toppings per protein + a choice of base.
// ---------------------------------------------------------------------------

/**
 * Bowl bases are included in the bowl price. Individual component prices are not set.
 * Combos still sum these values, which keeps every base at the main's bowl price.
 */
export const bowlBaseSurcharges: Record<string, number> = {
  hummus: 0,
  lettuce: 0,
  mudardara: 0,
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
// Menu copy and items that are not workbook recipes.
// Existing ingredient and dish records are not replaced. Prices are the
// restaurant menu. Nutrition stays null when the sold portion is unknown.
// ---------------------------------------------------------------------------

export const menuInfo = {
  currency: "EUR" as const,
  dietaryNote: "Most dishes are suitable for vegans or vegetarians. Food is halal.",
  dietaryContactNote: "Please contact us if you have any questions regarding diet preferences.",
};

type RecipeKey = "falafel" | "cauliflower" | "sabich" | "chicken";

export const mainCopy: Record<RecipeKey, { menuName: string; description: string }> = {
  falafel: {
    menuName: "Green falafel",
    description: "Freshly baked falafel filled with fresh herbs, served with pickled cabbage",
  },
  cauliflower: {
    menuName: "Cauliflower shawarma",
    description:
      "Cauliflower florets covered in our Mediterranean spice mix, served with pickled cabbage and pomegranate seeds",
  },
  sabich: {
    menuName: "Aubergine sabich",
    description: "Crispy aubergine with hardboiled egg & amba sauce, served with pickled cabbage",
  },
  chicken: {
    menuName: "Grilled chicken",
    description:
      "Chicken thighs marinated with tomatoes, fresh herbs, spices, lemon & garlic, served with pickled onion and Tzatziki",
  },
};

function recipeKey(id: string): RecipeKey | null {
  if (id.includes("chicken")) return "chicken";
  if (id.includes("falafel")) return "falafel";
  if (id.includes("sabich")) return "sabich";
  if (id.includes("cauliflower")) return "cauliflower";
  return null;
}

function mainDescription(id: string): string {
  const key = recipeKey(id);
  return key ? mainCopy[key].description : "";
}

export const mealBases = {
  flatbread: {
    id: "flatbread",
    name: "Flatbread",
    description: "Lebanese flatbread with hummus",
    ingredientIds: ["flatbread", "hummus"],
  },
  pita: {
    id: "pita",
    name: "Pita",
    description: "Sourdough za'atar pita with hummus",
    ingredientIds: ["pita", "hummus"],
    variants: [
      { id: "regular", name: "Regular", ingredientId: "pita" },
      { id: "wholewheat", name: "Wholewheat", ingredientId: "wholewheat-pita" },
    ],
  },
  bowl: {
    id: "bowl",
    name: "Bowl",
    description: "Combination possible",
    pricing: {
      type: "included_in_bowl_price" as const,
      individualComponentPricesKnown: false,
    },
    components: [
      { id: "hummus", name: "Hummus", ingredientId: "hummus" },
      {
        id: "romaine-lettuce",
        name: "Romaine lettuce",
        description: ingredients.lettuce.description,
        ingredientId: "lettuce",
      },
      {
        id: "mudardara",
        name: "Mudardara",
        description: ingredients.mudardara.description,
        ingredientId: "mudardara",
      },
    ],
  },
};

export interface CatalogExtra {
  id: string;
  name: string;
  description?: string;
  price: number;
  group: "addon" | "extra_sauce";
  /** Existing workbook ingredient, when this extra is the same food. */
  ingredientId: string | null;
  /** Portion total when a serving size is known. Garnish grams are not, so add-ons stay null. */
  nutrition: Nutrition | null;
  nutritionPer100: Nutrition | null;
  nutritionSource?: string;
  tags: DietTagId[] | null;
  totalGrams: number | null;
}

function catalogExtra(
  id: string,
  name: string,
  price: number,
  group: CatalogExtra["group"],
  ingredientId: string | null,
  description?: string,
  extra: Partial<
    Pick<CatalogExtra, "nutrition" | "nutritionPer100" | "nutritionSource" | "tags" | "totalGrams">
  > = {}
): CatalogExtra {
  const nutritionPer100 =
    extra.nutritionPer100 ?? (ingredientId ? ingredients[ingredientId].nutritionPer100 : null);
  return {
    id,
    name,
    description,
    price,
    group,
    ingredientId,
    nutrition: extra.nutrition ?? null,
    nutritionPer100,
    nutritionSource: extra.nutritionSource,
    tags: extra.tags ?? null,
    totalGrams: extra.totalGrams ?? null,
  };
}

const USDA_MINT: Nutrition = {
  calories: 70,
  protein: 3.8,
  carbs: 14.9,
  sugar: 0,
  fat: 0.9,
  saturatedFat: 0.3,
  fiber: 8,
  salt: 0.08,
};
const USDA_PICKLES: Nutrition = {
  calories: 11,
  protein: 0.3,
  carbs: 2.3,
  sugar: 1.1,
  fat: 0.2,
  saturatedFat: 0,
  fiber: 1.2,
  salt: 3.02,
};
const USDA_HOT_CHILI: Nutrition = {
  calories: 40,
  protein: 2,
  carbs: 9.5,
  sugar: 5.1,
  fat: 0.2,
  saturatedFat: 0,
  fiber: 1.5,
  salt: 0.02,
};
const USDA_FETA: Nutrition = {
  calories: 265,
  protein: 14.2,
  carbs: 3.9,
  sugar: 0,
  fat: 21.5,
  saturatedFat: 13.3,
  fiber: 0,
  salt: 2.85,
};
const USDA_HOT_SAUCE: Nutrition = {
  calories: 21,
  protein: 0.9,
  carbs: 3.9,
  sugar: 2.6,
  fat: 0.6,
  saturatedFat: 0.1,
  fiber: 0.7,
  salt: 0.06,
};
const REFERENCE_BABA: Nutrition = {
  calories: 104,
  protein: 2.4,
  carbs: 5.3,
  sugar: 1.7,
  fat: 7.9,
  saturatedFat: 1.2,
  fiber: 2.4,
  salt: 1.17,
};
const REFERENCE_LENTIL_SOUP: Nutrition = {
  calories: 100,
  protein: 4.7,
  carbs: 12.5,
  sugar: 1.5,
  fat: 3.7,
  saturatedFat: 0.5,
  fiber: 3.8,
  salt: 0.6,
};
const REFERENCE_TAHINI_BROWNIE: Nutrition = {
  calories: 333,
  protein: 6.7,
  carbs: 37,
  sugar: 30,
  fat: 20,
  saturatedFat: 3.5,
  fiber: 2.5,
  salt: 0.4,
};
const COLA_PER_100_ML: Nutrition = {
  calories: 42,
  protein: 0,
  carbs: 10.6,
  sugar: 10.6,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0,
};
const COLA_CAN: Nutrition = {
  calories: 139,
  protein: 0,
  carbs: 35,
  sugar: 35,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0,
};
const COLA_ZERO_PER_100_ML: Nutrition = {
  calories: 0.3,
  protein: 0,
  carbs: 0,
  sugar: 0,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0.02,
};
const COLA_ZERO_CAN: Nutrition = {
  calories: 1,
  protein: 0,
  carbs: 0,
  sugar: 0,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0.07,
};
const WATER: Nutrition = {
  calories: 0,
  protein: 0,
  carbs: 0,
  sugar: 0,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0,
};
const SOOF_PER_100_ML: Nutrition = {
  calories: 27,
  protein: 0,
  carbs: 6.4,
  sugar: 6.1,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0.04,
};
const SOOF_CAN: Nutrition = {
  calories: 67.5,
  protein: 0,
  carbs: 16,
  sugar: 15.3,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0.1,
};
const HERBAL_TEA_PER_100_ML: Nutrition = {
  calories: 1,
  protein: 0,
  carbs: 0.2,
  sugar: 0,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0,
};
const HERBAL_TEA_CUP: Nutrition = {
  calories: 2.5,
  protein: 0,
  carbs: 0.5,
  sugar: 0,
  fat: 0,
  saturatedFat: 0,
  fiber: 0,
  salt: 0,
};

export const addons: CatalogExtra[] = [
  catalogExtra(
    "romaine-lettuce",
    "Romaine lettuce",
    0.5,
    "addon",
    "lettuce",
    "Crisp romaine, served with Mediterranean dressing.",
    { tags: ["vegan"] }
  ),
  catalogExtra("parsley", "Parsley", 0.5, "addon", "parsley", "Fresh flat-leaf parsley.", {
    tags: ["vegan"],
  }),
  catalogExtra("fresh-mint", "Fresh mint", 0.5, "addon", null, "Fresh mint leaves.", {
    nutritionPer100: USDA_MINT,
    nutrition: USDA_MINT,
    totalGrams: 100,
    nutritionSource:
      "USDA FoodData Central, peppermint, fresh, per 100 g. Sugars are not reported there. The garnish weight is not defined, so this is per 100 g.",
    tags: ["vegan"],
  }),
  catalogExtra(
    "pickled-onions",
    "Pickled onions",
    0.5,
    "addon",
    "pickled-onion",
    "Sweet-sour pickled onions.",
    { tags: ["vegan"] }
  ),
  catalogExtra(
    "pickled-cabbage",
    "Pickled cabbage",
    1,
    "addon",
    "pickled-cabbage",
    "Lightly pickled cabbage.",
    { tags: ["vegan"] }
  ),
  catalogExtra(
    "mediterranean-pickles",
    "Mediterranean pickles",
    1,
    "addon",
    null,
    "Brined cucumber pickles.",
    {
      nutritionPer100: USDA_PICKLES,
      nutrition: USDA_PICKLES,
      totalGrams: 100,
      nutritionSource:
        "USDA FoodData Central, pickles, cucumber, sour, per 100 g. Salt is 1208 mg sodium. Saturated fat was not reported.",
      tags: ["vegan"],
    }
  ),
  catalogExtra(
    "shifka-peppers",
    "Shifka peppers",
    1,
    "addon",
    null,
    "Pickled hot shipka peppers.",
    {
      nutritionPer100: USDA_HOT_CHILI,
      nutrition: USDA_HOT_CHILI,
      totalGrams: 100,
      nutritionSource:
        "USDA FoodData Central, raw green hot chili pepper, per 100 g. A pickled shipka panel was not found, so salt is lower than a brine.",
      tags: ["vegan"],
    }
  ),
  catalogExtra("feta", "Feta", 1, "addon", null, "Crumbled salted feta.", {
    nutritionPer100: USDA_FETA,
    nutrition: USDA_FETA,
    totalGrams: 100,
    nutritionSource: "USDA FoodData Central, cheese, feta, per 100 g. Salt is 1139 mg sodium.",
    tags: ["vegetarian", "dairy"],
  }),
  catalogExtra("eggs", "Eggs", 1.5, "addon", "egg", "Hard-boiled egg.", {
    tags: ["vegetarian", "egg"],
  }),
  catalogExtra(
    "pomegranate-seeds",
    "Pomegranate seeds",
    1.5,
    "addon",
    "pomegranate-seeds",
    "Fresh pomegranate seeds.",
    { tags: ["vegan"] }
  ),
];

export const extraSauces: CatalogExtra[] = [
  catalogExtra("amba", "Tangy amba", 1, "extra_sauce", "amba", "Mango and spices", {
    tags: ["vegan"],
  }),
  catalogExtra("hot-sauce", "Hot sauce", 1, "extra_sauce", null, "Chili, chiles and garlic.", {
    nutritionPer100: USDA_HOT_SAUCE,
    nutrition: USDA_HOT_SAUCE,
    totalGrams: 100,
    nutritionSource:
      "USDA FoodData Central, canned hot chili pepper sauce, per 100 g. This is a plain chili sauce, not Mima's batch.",
    tags: ["vegan"],
  }),
  catalogExtra("tarator", "Tarator", 1, "extra_sauce", "tarator", "Tahini and lemon", {
    tags: ["vegan", "sesame"],
  }),
];

export interface CatalogOption {
  id: string;
  name: string;
  description?: string;
  ingredientId: string | null;
  nutrition: Nutrition | null;
  nutritionPer100: Nutrition | null;
  nutritionSource?: string;
  portionNote?: string;
  tags: DietTagId[] | null;
}

export interface StandaloneItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  categoryName?: string;
  options?: CatalogOption[];
  ingredientId: string | null;
  nutrition: Nutrition | null;
  nutritionPer100: Nutrition | null;
  nutritionSource?: string;
  tags: DietTagId[] | null;
  totalGrams: number | null;
}

function catalogOption(
  id: string,
  name: string,
  ingredientId: string | null,
  extra: Partial<
    Pick<
      CatalogOption,
      "description" | "nutrition" | "nutritionPer100" | "nutritionSource" | "portionNote" | "tags"
    >
  > = {}
): CatalogOption {
  return {
    id,
    name,
    description: extra.description,
    ingredientId,
    nutrition: extra.nutrition ?? null,
    nutritionPer100:
      extra.nutritionPer100 ?? (ingredientId ? ingredients[ingredientId].nutritionPer100 : null),
    nutritionSource: extra.nutritionSource,
    portionNote: extra.portionNote,
    tags: extra.tags ?? null,
  };
}

function standaloneItem(
  id: string,
  name: string,
  price: number,
  extras: Partial<Omit<StandaloneItem, "id" | "name" | "price">> = {}
): StandaloneItem {
  const ingredientId = extras.ingredientId ?? null;
  return {
    id,
    name,
    description: extras.description,
    price,
    categoryName: extras.categoryName,
    options: extras.options,
    ingredientId,
    nutrition: extras.nutrition ?? null,
    nutritionPer100:
      extras.nutritionPer100 ?? (ingredientId ? ingredients[ingredientId].nutritionPer100 : null),
    nutritionSource: extras.nutritionSource,
    tags: extras.tags ?? null,
    totalGrams: extras.totalGrams ?? null,
  };
}

const FALAFEL_MEZZE_PORTION =
  "Sold as 6 pieces. The workbook portion is 4 pieces / 120 g, so this sold total is not calculated.";

export const mezze: StandaloneItem[] = [
  standaloneItem("mezzes-pita", "Pita", 2.95, {
    ingredientId: "pita",
    description: "Sourdough za'atar pita.",
    tags: ["vegan", "gluten"],
  }),
  standaloneItem("mezzes-flatbread", "Flatbread", 1.95, {
    ingredientId: "flatbread",
    description: "Lebanese flatbread.",
    tags: ["vegan", "gluten"],
  }),
  standaloneItem("mezzes-grilled-chicken", "Grilled chicken", 5.5, {
    ingredientId: "grilled-chicken",
    description: mainCopy.chicken.description,
    tags: ["meat", "halal"],
  }),
  standaloneItem(
    "mezzes-cauliflower-shawarma-falafel-sabich",
    "Cauliflower shawarma, Falafel (6 pieces) or Sabich",
    4.95,
    {
      description: "Choose cauliflower shawarma, six falafel, or sabich.",
      options: [
        catalogOption("cauliflower-shawarma", "Cauliflower shawarma", "cauliflower", {
          description: mainCopy.cauliflower.description,
          tags: ["vegan"],
        }),
        catalogOption("falafel", "Falafel (6 pieces)", "falafel", {
          description: mainCopy.falafel.description,
          portionNote: FALAFEL_MEZZE_PORTION,
          tags: ["vegan", "gluten"],
        }),
        catalogOption("sabich", "Sabich", "aubergine", {
          description: mainCopy.sabich.description,
          tags: ["vegetarian", "egg"],
        }),
      ],
    }
  ),
  standaloneItem("mezzes-hummus-tzatziki-baba-ganoush", "Hummus, Tzatziki or Baba ganoush", 4.5, {
    description: "Choose hummus, tzatziki, or baba ganoush.",
    options: [
      catalogOption("hummus", "Hummus", "hummus", {
        description: "Chickpeas blended with tahini and lemon.",
        tags: ["vegan", "sesame"],
      }),
      catalogOption("tzatziki", "Tzatziki", "tzatziki", {
        description: "Yogurt with cucumber and garlic.",
        tags: ["vegetarian", "dairy"],
      }),
      catalogOption("baba-ganoush", "Baba ganoush", null, {
        description: "Roasted aubergine blended with tahini, lemon, and garlic.",
        nutritionPer100: REFERENCE_BABA,
        nutrition: REFERENCE_BABA,
        nutritionSource:
          "Typical baba ghanoush specification, per 100 g (roasted aubergine, tahini, lemon). Not a test of Mima's batch.",
        tags: ["vegan", "sesame"],
      }),
    ],
  }),
  standaloneItem(
    "mezzes-pickled-cabbage-or-pickled-onion",
    "Pickled cabbage or pickled onion",
    4.5,
    {
      description: "Choose pickled cabbage or pickled onion.",
      tags: ["vegan"],
      options: [
        catalogOption("pickled-cabbage", "Pickled cabbage", "pickled-cabbage", { tags: ["vegan"] }),
        catalogOption("pickled-onion", "Pickled onion", "pickled-onion", { tags: ["vegan"] }),
      ],
    }
  ),
];

export const soups: StandaloneItem[] = [
  standaloneItem("lebanese-lentil-soup", "Lebanese lentil soup", 4.95, {
    description: "Red lentil soup with cumin and lemon, served with flatbread croutons.",
    nutrition: REFERENCE_LENTIL_SOUP,
    nutritionPer100: REFERENCE_LENTIL_SOUP,
    totalGrams: 100,
    nutritionSource:
      "Per 100 g of a typical shorbat adas. Energy, fat, carbohydrate, and protein follow tracked lentil-soup meals. Sugar, saturated fat, fiber, and salt are typical for this soup, not a lab test of Mima's bowl. Croutons are extra.",
    tags: ["vegan", "gluten"],
  }),
];

export const desserts: StandaloneItem[] = [
  standaloneItem("tahini-brownie", "Tahini brownie", 3.5, {
    description: "Chocolate brownie made with tahini.",
    nutrition: REFERENCE_TAHINI_BROWNIE,
    nutritionPer100: REFERENCE_TAHINI_BROWNIE,
    totalGrams: 100,
    nutritionSource:
      "Typical tahini brownie, per 100 g (about 333 kcal, 20 g fat, 30 g sugar). Saturated fat and salt are typical for this style of brownie, not a test of Mima's brownie.",
    tags: ["sesame"],
  }),
];

export const drinks: StandaloneItem[] = [
  standaloneItem("coca-cola", "Coca-Cola", 2.95, {
    categoryName: "Canned soda",
    description: "Coca-Cola Original Taste, 330 ml can.",
    nutrition: COLA_CAN,
    nutritionPer100: COLA_PER_100_ML,
    totalGrams: 330,
    nutritionSource:
      "Coca-Cola Original Taste label, per 330 ml can and per 100 ml. Fiber is not declared.",
    tags: ["vegan"],
  }),
  standaloneItem("coca-cola-zero", "Coca-Cola Zero", 2.95, {
    categoryName: "Canned soda",
    description: "Coca-Cola Zero Sugar, 330 ml can. No sugar.",
    nutrition: COLA_ZERO_CAN,
    nutritionPer100: COLA_ZERO_PER_100_ML,
    totalGrams: 330,
    nutritionSource:
      "Coca-Cola Zero Sugar label, per 330 ml (1 kcal, 0.07 g salt) and per 100 ml. Fiber is not declared.",
    tags: ["vegan"],
  }),
  standaloneItem("marie-stella-maris", "Marie-Stella-Maris", 2.95, {
    description: "Natural mineral water, still or sparkling.",
    nutrition: WATER,
    nutritionPer100: WATER,
    nutritionSource:
      "Retailer label for Marie-Stella-Maris mineral water: 0 kcal, 0 g fat, carbohydrate, sugar, protein, and salt.",
    tags: ["vegan"],
  }),
  standaloneItem("soof-sparkling", "Soof Sparkling", 3.5, {
    description:
      "Lightly sparkling fruit soda in lemon, rose, or blackcurrant. 250 ml can. Only naturally occurring sugars.",
    nutrition: SOOF_CAN,
    nutritionPer100: SOOF_PER_100_ML,
    totalGrams: 250,
    nutritionSource:
      "Soof Sparkling Lemon, Mint & Apple label, per 100 ml, scaled to the 250 ml can. Rose is 6.6 g carbohydrate and 5.9 g sugar per 100 ml; blackcurrant is 6.5 g and 6.2 g. Fiber is not declared.",
    tags: ["vegan"],
  }),
  standaloneItem("homemade-rose-iced-tea", "Home made rose ice tea", 3.5, {
    description: "House rose iced tea.",
    nutrition: HERBAL_TEA_CUP,
    nutritionPer100: HERBAL_TEA_PER_100_ML,
    totalGrams: 250,
    nutritionSource:
      "USDA brewed herbal tea, unsweetened, per 100 g, scaled to a 250 ml cup. Added sugar in the house tea is not published, so the sugar here can be low.",
    tags: ["vegan"],
  }),
  standaloneItem("fresh-mint-tea", "Fresh mint tea (hot)", 2.95, {
    description: "Hot tea brewed with fresh mint.",
    nutrition: HERBAL_TEA_CUP,
    nutritionPer100: HERBAL_TEA_PER_100_ML,
    totalGrams: 250,
    nutritionSource: "USDA brewed herbal tea, unsweetened, per 100 g, scaled to a 250 ml cup.",
    tags: ["vegan"],
  }),
];

function pitaVariantChoices(dish: Dish) {
  const wholewheatRefs = dish.ingredients.map(ref =>
    ref.ingredientId === "pita" ? { ...ref, ingredientId: "wholewheat-pita" } : ref
  );
  return [
    {
      id: "regular" as const,
      name: "Regular",
      ingredientId: "pita",
      nutrition: dish.nutrition,
      totalGrams: dish.totalGrams,
    },
    {
      id: "wholewheat" as const,
      name: "Wholewheat",
      ingredientId: "wholewheat-pita",
      nutrition: calculateNutrition(wholewheatRefs),
      totalGrams: dish.totalGrams,
    },
  ];
}

function toMenuCard(item: StandaloneItem | CatalogExtra, category: string) {
  return {
    id: item.id,
    variant_id: item.id,
    name: item.name,
    category,
    price: item.price,
    description: item.description ?? "",
    available: true,
    nutrition: item.nutrition,
    nutritionPer100: item.nutritionPer100,
    nutritionSource: "nutritionSource" in item ? item.nutritionSource : undefined,
    tags: item.tags,
    totalGrams: item.totalGrams,
    ingredientId: item.ingredientId,
    options: "options" in item ? item.options : undefined,
    categoryName: "categoryName" in item ? item.categoryName : undefined,
    group: "group" in item ? item.group : undefined,
    isMimaMenu: true,
  };
}

// ---------------------------------------------------------------------------
// Menu Items formatted for Store/Menu Category display
// ---------------------------------------------------------------------------

const mealMenuItems = [
  ...dishes.map(dish => {
    const key = recipeKey(dish.id);
    return {
      id: dish.id,
      variant_id: dish.id,
      name: `${dish.name} ${dish.category === "Pita's" ? "Pita" : "Flatbread"}`,
      menuName: key ? mainCopy[key].menuName : dish.name,
      category: dish.category,
      price: getDishPrice(dish.id, dish.category),
      description: mainDescription(dish.id),
      available: true,
      ingredients: dish.ingredients,
      totalGrams: dish.totalGrams,
      nutrition: dish.nutrition,
      tags: dish.tags,
      variants: dish.category === "Pita's" ? pitaVariantChoices(dish) : undefined,
      isMimaMenu: true,
    };
  }),
  ...bowls.map(bowl => {
    const fromPrice = Math.min(...bowl.baseOptions.map(b => b.price));
    return {
      id: bowl.id,
      variant_id: bowl.id,
      name: `${bowl.name} Bowl`,
      menuName: recipeKey(bowl.id) ? mainCopy[recipeKey(bowl.id)!].menuName : bowl.name,
      category: bowl.category,
      price: fromPrice,
      priceIsFrom: false,
      description: mainDescription(bowl.id),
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

function menuCategory<T>(id: string, name: string, items: T[]) {
  return { id, handle: id, name, items };
}

const mezzeMenuItems = mezze.map(item => toMenuCard(item, "Mezzes"));
const soupMenuItems = soups.map(item => toMenuCard(item, "Soup"));
const dessertMenuItems = desserts.map(item => toMenuCard(item, "Desserts"));
const drinkMenuItems = drinks.map(item => toMenuCard(item, "Drinks"));
const addonMenuItems = [...addons, ...extraSauces].map(item => toMenuCard(item, "Add-ons"));

export const mimaMenuCategory = menuCategory("mima-menu", "Mima Menu", mealMenuItems);

export const mimaMenuCategories = [
  mimaMenuCategory,
  menuCategory("mezzes", "Mezzes", mezzeMenuItems),
  menuCategory("soup", "Soup", soupMenuItems),
  menuCategory("desserts", "Desserts", dessertMenuItems),
  menuCategory("drinks", "Drinks", drinkMenuItems),
  menuCategory("add-ons", "Add-ons", addonMenuItems),
];

export const mimaMenuItems = [
  ...mealMenuItems,
  ...mezzeMenuItems,
  ...soupMenuItems,
  ...dessertMenuItems,
  ...drinkMenuItems,
  ...addonMenuItems,
];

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
          ? matched.baseOptions.find(base => base.id === cartItem.base_id)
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

function ingredientLines(refs: DishIngredient[]) {
  return refs.map(ref => ({
    ingredient_id: ref.ingredientId,
    name: ingredients[ref.ingredientId]?.name ?? ref.ingredientId,
    grams: ref.grams,
    quantity: ref.quantity ?? null,
  }));
}

function splitTags(tags: DietTagId[] | null | undefined) {
  if (!tags?.length) {
    return { diet: null, faith: null, allergens: null };
  }
  const diet = tags.filter(tag => dietTags[tag]?.kind === "diet");
  const faith = tags.filter(tag => dietTags[tag]?.kind === "faith");
  const allergens = tags.filter(tag => dietTags[tag]?.kind === "allergen");
  return {
    diet: diet.length ? diet : null,
    faith: faith.length ? faith : null,
    allergens: allergens.length ? allergens : null,
  };
}

function per100(ingredientId: string | null) {
  if (!ingredientId) return null;
  return ingredients[ingredientId]?.nutritionPer100 ?? null;
}

/** Plain menu document for storage. Nutrition figures come from the recipes above. */
export function buildMimaMenuDocument() {
  const mains = (Object.keys(mainCopy) as RecipeKey[]).map(key => {
    const flatbread = dishes.find(
      dish => dish.category === "Flatbreads" && recipeKey(dish.id) === key
    );
    const pita = dishes.find(dish => dish.category === "Pita's" && recipeKey(dish.id) === key);
    const bowl = bowls.find(item => recipeKey(item.id) === key);
    if (!flatbread || !pita || !bowl) {
      throw new Error(`Missing composed recipe for ${key}`);
    }

    return {
      id:
        key === "falafel"
          ? "green-falafel"
          : key === "cauliflower"
            ? "cauliflower-shawarma"
            : key === "sabich"
              ? "aubergine-sabich"
              : "grilled-chicken",
      recipe_key: key,
      name: mainCopy[key].menuName,
      recipe_name: flatbread.name,
      description: mainCopy[key].description,
      prices: {
        flatbread: getDishPrice(flatbread.id, "Flatbreads"),
        pita: getDishPrice(pita.id, "Pita's"),
        bowl: getDishPrice(bowl.id, "Bowls"),
      },
      composed: {
        flatbread: {
          id: flatbread.id,
          price: getDishPrice(flatbread.id, "Flatbreads"),
          total_grams: flatbread.totalGrams,
          nutrition: flatbread.nutrition,
          ...splitTags(flatbread.tags),
          tags: flatbread.tags,
          ingredients: ingredientLines(flatbread.ingredients),
        },
        pita: {
          id: pita.id,
          price: getDishPrice(pita.id, "Pita's"),
          description: mealBases.pita.description,
          variants: pitaVariantChoices(pita).map(variant => ({
            id: variant.id,
            name: variant.name,
            ingredient_id: variant.ingredientId,
            total_grams: variant.totalGrams,
            nutrition: variant.nutrition,
            ...splitTags(pita.tags),
            tags: pita.tags,
            ingredients: ingredientLines(
              variant.id === "wholewheat"
                ? pita.ingredients.map(ref =>
                    ref.ingredientId === "pita" ? { ...ref, ingredientId: "wholewheat-pita" } : ref
                  )
                : pita.ingredients
            ),
            note:
              variant.id === "wholewheat"
                ? "Same recipe grams as the regular pita. The bread uses USDA whole-wheat pita per 100 g instead of the workbook sourdough pita."
                : null,
          })),
        },
        bowl: {
          id: bowl.id,
          price: getDishPrice(bowl.id, "Bowls"),
          included_in_price: true,
          toppings_grams: bowl.toppingsGrams,
          toppings_nutrition: bowl.toppingsNutrition,
          toppings: ingredientLines(bowl.toppings),
          base_options: bowl.baseOptions.map(option => ({
            id: option.id,
            label: option.label,
            included_in_price: true,
            surcharge: option.surcharge,
            price: option.price,
            total_grams: option.totalGrams,
            nutrition: option.nutrition,
            ...splitTags(option.tags),
            tags: option.tags,
            ingredients: ingredientLines([...bowl.toppings, ...option.components]),
          })),
        },
      },
    };
  });

  const extraDocument = (item: CatalogExtra) => ({
    id: item.id,
    name: item.name,
    description: item.description ?? null,
    price: item.price,
    ingredient_id: item.ingredientId,
    nutrition: item.nutrition,
    nutrition_per_100: item.nutritionPer100,
    nutrition_source: item.nutritionSource ?? null,
    ...splitTags(item.tags),
    tags: item.tags,
  });

  const optionDocument = (option: CatalogOption) => ({
    id: option.id,
    name: option.name,
    description: option.description ?? null,
    ingredient_id: option.ingredientId,
    nutrition: option.nutrition,
    nutrition_per_100: option.nutritionPer100,
    nutrition_source: option.nutritionSource ?? null,
    portion_note: option.portionNote ?? null,
    ...splitTags(option.tags),
    tags: option.tags,
  });

  const standaloneDocument = (item: StandaloneItem) => ({
    id: item.id,
    name: item.name,
    description: item.description ?? null,
    price: item.price,
    category_name: item.categoryName ?? null,
    ingredient_id: item.ingredientId,
    nutrition: item.nutrition,
    nutrition_per_100: item.nutritionPer100 ?? per100(item.ingredientId),
    nutrition_source: item.nutritionSource ?? null,
    total_grams: item.totalGrams,
    ...splitTags(item.tags),
    tags: item.tags,
    options: item.options?.map(optionDocument) ?? null,
  });

  return {
    menu: {
      currency: menuInfo.currency,
      info: {
        dietary_note: menuInfo.dietaryNote,
        dietary_contact_note: menuInfo.dietaryContactNote,
      },
      diet_tag_legend: dietTags,
      ingredients: Object.values(ingredients).map(ingredient => ({
        id: ingredient.id,
        name: ingredient.name,
        unit: ingredient.unit,
        description: ingredient.description ?? null,
        nutrition_per_100: ingredient.nutritionPer100,
      })),
      meal_builder: {
        name: "Build Your Meal",
        step_1: {
          name: "Pick one",
          bases: [
            {
              id: mealBases.flatbread.id,
              name: mealBases.flatbread.name,
              description: mealBases.flatbread.description,
              ingredient_ids: mealBases.flatbread.ingredientIds,
            },
            {
              id: mealBases.pita.id,
              name: mealBases.pita.name,
              description: mealBases.pita.description,
              ingredient_ids: mealBases.pita.ingredientIds,
              variants: mealBases.pita.variants.map(variant => ({
                id: variant.id,
                name: variant.name,
                ingredient_id: variant.ingredientId,
                nutrition_per_100: per100(variant.ingredientId),
                nutrition: null,
                note:
                  variant.id === "wholewheat"
                    ? "USDA whole-wheat pita per 100 g. The composed pita meal is on each main."
                    : null,
              })),
            },
            {
              id: mealBases.bowl.id,
              name: mealBases.bowl.name,
              description: mealBases.bowl.description,
              pricing: {
                type: mealBases.bowl.pricing.type,
                individual_component_prices_known:
                  mealBases.bowl.pricing.individualComponentPricesKnown,
              },
              components: mealBases.bowl.components.map(component => ({
                id: component.id,
                name: component.name,
                description: "description" in component ? (component.description ?? null) : null,
                ingredient_id: component.ingredientId,
                nutrition_per_100: per100(component.ingredientId),
              })),
            },
          ],
        },
        step_2: {
          name: "Choose your main",
          description: "Served with Mediterranean salad & tarator (tahini & lemon)",
          note: "This line is the builder step copy. Dish ingredient lists are unchanged.",
          mains,
        },
        step_3: {
          name: "Final touch",
          addons: addons.map(extraDocument),
          extra_sauces: extraSauces.map(extraDocument),
        },
      },
      standalone_items: {
        mezzes: mezze.map(standaloneDocument),
        soup: soups.map(standaloneDocument),
        desserts: desserts.map(standaloneDocument),
        drinks: drinks.map(standaloneDocument),
      },
      categories: mimaMenuCategories.map(category => ({
        id: category.id,
        handle: category.handle,
        name: category.name,
        items: category.items.map(item => ({
          id: item.id,
          name: item.name,
          menu_name: "menuName" in item ? item.menuName : item.name,
          description: item.description || null,
          price: item.price,
          currency: menuInfo.currency,
          category: item.category,
          category_name: "categoryName" in item ? (item.categoryName ?? null) : null,
          group: "group" in item ? (item.group ?? null) : null,
          nutrition: item.nutrition,
          nutrition_per_100: "nutritionPer100" in item ? (item.nutritionPer100 ?? null) : null,
          nutrition_source: "nutritionSource" in item ? (item.nutritionSource ?? null) : null,
          total_grams: item.totalGrams,
          ...splitTags("tags" in item ? item.tags : null),
          tags: "tags" in item ? item.tags : null,
          ingredients:
            "ingredients" in item && item.ingredients ? ingredientLines(item.ingredients) : null,
          base_options:
            "baseOptions" in item && item.baseOptions
              ? item.baseOptions.map(option => ({
                  id: option.id,
                  label: option.label,
                  included_in_price: true,
                  surcharge: option.surcharge,
                  price: option.price,
                  total_grams: option.totalGrams,
                  nutrition: option.nutrition,
                  ...splitTags(option.tags),
                  tags: option.tags,
                }))
              : null,
          variants:
            "variants" in item && item.variants
              ? item.variants.map(variant => ({
                  id: variant.id,
                  name: variant.name,
                  ingredient_id: variant.ingredientId,
                  nutrition: variant.nutrition,
                  total_grams: variant.totalGrams,
                }))
              : null,
          options:
            "options" in item && item.options
              ? item.options.map(option => optionDocument(option))
              : null,
        })),
      })),
    },
  };
}

const mimaMenu = {
  restaurant: "Mima",
  menuInfo,
  ingredients,
  dietTags,
  mealBases,
  mainCopy,
  dishes,
  bowlBaseCombos,
  bowls,
  addons,
  extraSauces,
  mezze,
  soups,
  desserts,
  drinks,
  mimaMenuItems,
  mimaMenuCategory,
  mimaMenuCategories,
  buildMimaMenuDocument,
  calculateCartNutrition,
};

export default mimaMenu;
