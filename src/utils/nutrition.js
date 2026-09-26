/**
 * @typedef {Object} Nutrition
 * @property {number} calories
 * @property {number} protein
 * @property {number} carbs
 * @property {number} sugar
 * @property {number} fat
 * @property {number} saturatedFat
 * @property {number} fiber
 * @property {number} salt
 */

export const NUTRITION_KEYS = [
  "calories",
  "protein",
  "carbs",
  "sugar",
  "fat",
  "saturatedFat",
  "fiber",
  "salt",
];

/**
 * Totals nutrition over cart lines or saved order lines, with the same rule the backend uses
 * for an order: skip lines without nutrition, multiply by quantity, never add extras, round
 * each sum to 2 decimals.
 * @param {Array<{ quantity?: number, nutrition?: Nutrition | null, total_grams?: number | null }>} lines
 * @returns {{ nutrition: Nutrition | null, nutrition_lines_included: number, nutrition_lines_skipped: number, total_grams: number | null }}
 */
export function sumNutrition(lines) {
  let total = null;
  let grams = null;
  let included = 0;
  let skipped = 0;

  for (const line of Array.isArray(lines) ? lines : []) {
    if (!line) continue;
    if (!line.nutrition) {
      skipped += 1;
      continue;
    }
    const quantity = Number(line.quantity) || 1;
    included += 1;
    total ??= {};
    for (const [key, value] of Object.entries(line.nutrition)) {
      total[key] = (total[key] ?? 0) + (Number(value) || 0) * quantity;
    }
    if (line.total_grams != null) {
      grams = (grams ?? 0) + Number(line.total_grams) * quantity;
    }
  }

  const nutrition = total
    ? Object.fromEntries(Object.entries(total).map(([k, v]) => [k, Number(v.toFixed(2))]))
    : null;

  return {
    nutrition,
    nutrition_lines_included: included,
    nutrition_lines_skipped: skipped,
    total_grams: grams === null ? null : Math.round(grams),
  };
}
