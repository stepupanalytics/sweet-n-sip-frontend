import { STORE_HOURS } from "../config/storeHours";

/**
 * Turn an apiClient error into text a customer can act on.
 * Offline, closed, rate-limit, stock, and not-configured errors get friendly copy; other errors fall back.
 */
export function apiErrorMessage(err, t, fallback) {
  if (err?.type === "api_not_configured") {
    return t("api.not_configured", {
      defaultValue: "Online ordering is being set up. Order at the window on Western Avenue for now.",
    });
  }
  if (err?.offline) {
    return t("api.offline", {
      defaultValue: "We couldn't reach the shop. Check your connection and try again.",
    });
  }
  if (err?.code === "shop_closed" || err?.data?.code === "shop_closed") {
    return `${t("notices.closed_title")} ${t("notices.closed_body", {
      open: STORE_HOURS.open,
      close: STORE_HOURS.close,
    })}`;
  }
  if (err?.code === "orders_paused" || err?.data?.code === "orders_paused") {
    return `${t("notices.paused_title", {
      defaultValue: "We're not taking online orders right now.",
    })} ${t("notices.paused_body", {
      defaultValue: "Online ordering is temporarily paused. Please check back shortly.",
    })}`;
  }
  if (err?.code === "addons_unavailable" || err?.data?.code === "addons_unavailable") {
    return t("checkout.addonsUnavailable", {
      defaultValue:
        "Some extras in your bag are no longer available. Please check your bag and try again. If nothing has changed, try again in a minute.",
    });
  }
  if (err?.code === "insufficient_inventory" || err?.data?.code === "insufficient_inventory") {
    return t("checkout.insufficientInventory", {
      defaultValue: "One or more items in your bag just sold out. Please review your bag and try again.",
    });
  }
  if (err?.status === 429 || err?.type === "too_many_requests") {
    return t("checkout.tooManyRequests", {
      defaultValue: "Too many checkout attempts. Please wait a few minutes and try again.",
    });
  }
  if (Array.isArray(err?.errors) && err.errors.length > 0) {
    return err.errors.map(e => e.message).join(" • ");
  }
  return err?.message || fallback;
}
