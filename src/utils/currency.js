import { Currency_Code, Currency_Locale } from "./constants";

const formatter = new Intl.NumberFormat(Currency_Locale, {
  style: "currency",
  currency: Currency_Code,
});

/** Formats a price from the API (major units, e.g. 4.5) for display. */
export function formatPrice(amount) {
  if (amount === undefined || amount === null || amount === "" || isNaN(Number(amount))) return "";
  return formatter.format(Number(amount));
}
