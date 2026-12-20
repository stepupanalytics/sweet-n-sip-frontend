import en from "./en.json";

function lookup(key) {
  return key.split(".").reduce((obj, part) => obj?.[part], en);
}

/**
 * Looks up an English UI string from `en.json`, with `count` pluralization,
 * `returnObjects`, `{{var}}` interpolation, and `defaultValue` fallback.
 */
export function t(key, options = {}) {
  const { count, defaultValue, returnObjects, ...vars } = options;

  let value =
    typeof count === "number"
      ? (lookup(`${key}_${count === 1 ? "one" : "other"}`) ?? lookup(key))
      : lookup(key);

  if (value === undefined) {
    value = defaultValue ?? key;
  }

  if (returnObjects || typeof value !== "string") {
    return value;
  }

  const allVars = typeof count === "number" ? { count, ...vars } : vars;
  return value.replace(/\{\{(\w+)\}\}/g, (_, name) =>
    allVars[name] !== undefined ? String(allVars[name]) : ""
  );
}

export function useTranslation() {
  return { t };
}
