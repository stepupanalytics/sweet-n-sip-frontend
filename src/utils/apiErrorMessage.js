/**
 * Turn an apiClient error into text a customer can act on.
 * Offline and not-configured errors get a translated message; server errors keep their own text.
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
  if (Array.isArray(err?.errors) && err.errors.length > 0) {
    return err.errors.map(e => e.message).join(" • ");
  }
  return err?.message || fallback;
}
