import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "../translations/en";
import { LuLoaderCircle, LuRefreshCw, LuSearch, LuUtensils } from "react-icons/lu";
import { lookupOrdersByEmail } from "../services/orderService";
import { getLookupEmail, saveLookupEmail } from "../services/checkoutService";
import { isTerminalStatus } from "../types/order";
import OrderLookupForm from "../components/TrackOrderComponents/OrderLookupForm";
import OrderStatusTimeline from "../components/TrackOrderComponents/OrderStatusTimeline";
import OrderDetailsSummary from "../components/TrackOrderComponents/OrderDetailsSummary";
import OrdersSidebar from "../components/TrackOrderComponents/OrdersSidebar";
import { apiErrorMessage } from "../utils/apiErrorMessage";

// Contract: sweet-n-sip-backend/docs/api-reference/order-lookup.md
const POLL_INTERVAL_MS = 8000;
const CONFIRM_WINDOW_MS = 90000;

export default function TrackOrderPage({ navigateToSection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const justPaid = Boolean(location.state?.justPaid);
  const preferredOrderId = location.state?.orderId || null;

  const [lookupEmail, setLookupEmail] = useState(() => getLookupEmail());
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(preferredOrderId);
  const [loading, setLoading] = useState(() => Boolean(getLookupEmail()));
  const [refreshing, setRefreshing] = useState(false);
  const [confirmingOrder, setConfirmingOrder] = useState(false);
  const [lookupError, setLookupError] = useState(null);
  const [showLookupForm, setShowLookupForm] = useState(() => !getLookupEmail());
  const [lastPolledAt, setLastPolledAt] = useState(null);

  const mountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const confirmUntilRef = useRef(justPaid ? Date.now() + CONFIRM_WINDOW_MS : 0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const selectedOrder = orders.find(o => o.id === selectedOrderId) || orders[0] || null;

  const hasActiveOrders = orders.some(o => !isTerminalStatus(o.status));
  const shouldKeepConfirming =
    confirmingOrder && confirmUntilRef.current > Date.now() && !selectedOrder;
  const shouldPoll =
    !showLookupForm && Boolean(lookupEmail) && (hasActiveOrders || shouldKeepConfirming);

  const fetchOrders = useCallback(
    async (email, { isBackground = false } = {}) => {
      const normalized = String(email || "").trim().toLowerCase();
      if (!normalized || inFlightRef.current) return;

      inFlightRef.current = true;
      if (!isBackground) {
        setLoading(true);
        setLookupError(null);
      }

      try {
        const result = await lookupOrdersByEmail(normalized);
        if (!mountedRef.current) return;

        const nextOrders = Array.isArray(result?.orders) ? result.orders : [];
        setLastPolledAt(new Date());

        if (nextOrders.length > 0) {
          setOrders(nextOrders);
          setSelectedOrderId(prev => {
            if (prev && nextOrders.some(o => o.id === prev)) return prev;
            if (preferredOrderId && nextOrders.some(o => o.id === preferredOrderId)) {
              return preferredOrderId;
            }
            return nextOrders[0].id;
          });
          if (!isBackground) {
            setShowLookupForm(false);
            setConfirmingOrder(false);
            setLookupError(null);
          } else {
            setConfirmingOrder(false);
            setLookupError(null);
          }
        } else if (confirmUntilRef.current > Date.now()) {
          setConfirmingOrder(true);
          setShowLookupForm(false);
          setLookupError(null);
        } else {
          setOrders([]);
          setSelectedOrderId(null);
          setConfirmingOrder(false);
          setShowLookupForm(true);
          setLookupError(
            t("trackOrder.notFoundMessage", {
              defaultValue:
                "No orders in the last 24 hours for this email. Check that it's the one you used at checkout.",
            })
          );
        }
      } catch (err) {
        if (!mountedRef.current) return;
        if (!isBackground) {
          const message =
            err?.type === "invalid_data"
              ? t("trackOrder.emailInvalid", { defaultValue: "Enter a valid email address." })
              : apiErrorMessage(
                  err,
                  t,
                  t("trackOrder.lookupError", {
                    defaultValue: "Could not look up orders right now. Please try again.",
                  })
                );
          setLookupError(message);
          setShowLookupForm(true);
        }
      } finally {
        inFlightRef.current = false;
        if (mountedRef.current && !isBackground) {
          setLoading(false);
        }
      }
    },
    [preferredOrderId, t]
  );

  useEffect(() => {
    if (lookupEmail) {
      fetchOrders(lookupEmail, { isBackground: false });
    }
    // Run only once on mount with initial sessionStorage email
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!shouldPoll) return undefined;

    let timerId = null;
    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled || document.visibilityState !== "visible") return;
      timerId = setTimeout(async () => {
        if (cancelled || document.visibilityState !== "visible") return;
        await fetchOrders(lookupEmail, { isBackground: true });
        if (confirmUntilRef.current > 0 && confirmUntilRef.current <= Date.now() && orders.length === 0) {
          setConfirmingOrder(false);
          setShowLookupForm(true);
          setLookupError(
            t("trackOrder.notFoundMessage", {
              defaultValue:
                "No orders in the last 24 hours for this email. Check that it's the one you used at checkout.",
            })
          );
        } else {
          scheduleNext();
        }
      }, POLL_INTERVAL_MS);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        if (timerId) clearTimeout(timerId);
        fetchOrders(lookupEmail, { isBackground: true }).then(scheduleNext);
      } else if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    scheduleNext();

    return () => {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchOrders, lookupEmail, orders.length, shouldPoll, t]);

  const handleManualLookup = async email => {
    confirmUntilRef.current = 0;
    setConfirmingOrder(false);
    setLookupEmail(email);
    saveLookupEmail(email);
    await fetchOrders(email, { isBackground: false });
  };

  const handleSelectOrder = orderItem => {
    setSelectedOrderId(orderItem.id);
    setShowLookupForm(false);
  };

  const handleRefreshStatus = async () => {
    if (!lookupEmail) return;
    setRefreshing(true);
    try {
      await fetchOrders(lookupEmail, { isBackground: true });
    } finally {
      if (mountedRef.current) setRefreshing(false);
    }
  };

  const handleGoToMenu = () => {
    if (navigateToSection) {
      navigateToSection("menu");
    } else {
      navigate("/menu");
    }
  };

  const handleOpenSearchForm = () => {
    setShowLookupForm(true);
    setLookupError(null);
  };

  const isCurrentOrderActive = selectedOrder && !isTerminalStatus(selectedOrder.status);
  const showingDashboard = !loading && !confirmingOrder && orders.length > 0 && !showLookupForm;

  return (
    <main className="relative isolate min-h-[calc(100vh-6rem)] overflow-x-clip bg-(--color-background) py-4 sm:py-5 lg:py-6 text-(--color-text-main)">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(201,109,83,0.1),transparent_35%),radial-gradient(circle_at_85%_80%,rgba(20,26,68,0.08),transparent_40%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Compact Header Bar */}
        <header
          className={`mb-4 sm:mb-5 flex flex-col gap-3 ${
            showingDashboard
              ? "sm:flex-row sm:items-center sm:justify-between border-b border-(--color-highlight)/12 pb-3.5"
              : "items-center text-center"
          }`}
        >
          <div className={showingDashboard ? "min-w-0" : ""}>
            <div
              className={`flex flex-wrap items-center gap-2 ${
                showingDashboard ? "" : "justify-center"
              }`}
            >
              <h1
                className={`m-0 font-bold tracking-tight text-(--color-text-main) ${
                  showingDashboard ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
                }`}
              >
                {t("trackOrder.title", { defaultValue: "Track Your Order" })}
              </h1>

              {isCurrentOrderActive && showingDashboard && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-500/15 px-2.5 py-0.5 text-[0.68rem] font-bold text-emerald-950">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  </span>
                  <span>
                    {t("trackOrder.liveUpdatesActive", { defaultValue: "Live" })}
                    {lastPolledAt && (
                      <span className="font-semibold text-emerald-900/80">
                        {" "}
                        Â·{" "}
                        {lastPolledAt.toLocaleTimeString("en-GB", {
                          timeZone: "Europe/London",
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </span>
                    )}
                  </span>
                </span>
              )}
            </div>
            {!showingDashboard && (
              <p className="m-0 mx-auto mt-1.5 max-w-xl text-xs sm:text-sm leading-relaxed text-(--color-text-main)/75">
                {t("trackOrder.subtitle", {
                  defaultValue: "Follow your order from received through to ready to collect.",
                })}
              </p>
            )}
          </div>

          {showingDashboard && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                id="track-order-refresh-btn"
                onClick={handleRefreshStatus}
                disabled={refreshing}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-(--color-highlight) px-3.5 py-2 text-xs font-bold text-(--color-background) shadow-xs transition hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
              >
                <LuRefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                <span>{t("trackOrder.actionRefresh", { defaultValue: "Refresh" })}</span>
              </button>

              <button
                type="button"
                id="track-another-order-btn"
                onClick={handleOpenSearchForm}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-(--color-highlight)/20 bg-(--color-background) px-3.5 py-2 text-xs font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40 active:scale-[0.98]"
              >
                <LuSearch className="h-3.5 w-3.5" />
                <span>
                  {t("trackOrder.actionTrackAnother", { defaultValue: "Search another order" })}
                </span>
              </button>

              <button
                type="button"
                onClick={handleGoToMenu}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-(--color-highlight)/20 bg-(--color-background) px-3.5 py-2 text-xs font-semibold text-(--color-text-main) transition hover:bg-(--color-component-background)/40 active:scale-[0.98]"
              >
                <LuUtensils className="h-3.5 w-3.5" />
                <span>{t("trackOrder.browseMenu", { defaultValue: "Menu" })}</span>
              </button>
            </div>
          )}
        </header>

        {loading || confirmingOrder ? (
          <div className="mx-auto mt-6 max-w-xl rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-8 sm:p-10 text-center shadow-[0_20px_40px_rgba(20,26,68,0.08)] backdrop-blur-md">
            <LuLoaderCircle className="mx-auto h-9 w-9 animate-spin text-(--color-highlight)" />
            <p className="mt-3 text-sm font-semibold text-(--color-text-main)/80">
              {confirmingOrder
                ? t("trackOrder.confirmingOrder", {
                    defaultValue: "We're confirming your order...",
                  })
                : t("trackOrder.searching", { defaultValue: "Loading orders..." })}
            </p>
          </div>
        ) : showingDashboard ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr] lg:gap-5 items-start">
            {/* One column on a phone: the status, the list of orders, then the details */}
            <div className="order-2 min-w-0 lg:order-none">
              <OrdersSidebar
                orders={orders}
                selectedOrder={selectedOrder}
                onSelectOrder={handleSelectOrder}
                onSearchAnother={handleOpenSearchForm}
              />
            </div>

            {selectedOrder && (
              <div className="contents lg:block lg:min-w-0 lg:space-y-4">
                <div className="order-1 min-w-0">
                  <OrderStatusTimeline order={selectedOrder} />
                </div>
                <div className="order-3 min-w-0">
                  <OrderDetailsSummary order={selectedOrder} />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {orders.length > 0 && (
              <div className="mx-auto max-w-xl text-left">
                <button
                  type="button"
                  onClick={() => setShowLookupForm(false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-(--color-highlight) transition hover:underline sm:text-sm"
                >
                  <span>
                    â† {t("trackOrder.backToActiveOrders", { defaultValue: "Back to Your Orders" })}{" "}
                    ({orders.length})
                  </span>
                </button>
              </div>
            )}
            <OrderLookupForm
              onLookup={handleManualLookup}
              isLoading={loading}
              error={lookupError}
              defaultEmail={lookupEmail}
            />
          </div>
        )}
      </div>
    </main>
  );
}
