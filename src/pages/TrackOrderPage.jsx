import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LuLoaderCircle, LuRefreshCw, LuSearch, LuUtensils, LuRadio } from "react-icons/lu";
import {
  trackOrder,
  lookupOrder,
  getActiveOrders,
  searchActiveOrders,
  getOrderById,
} from "../services/orderService";
import { isTerminalStatus } from "../types/order";
import OrderLookupForm from "../components/TrackOrderComponents/OrderLookupForm";
import OrderStatusTimeline from "../components/TrackOrderComponents/OrderStatusTimeline";
import OrderDetailsSummary from "../components/TrackOrderComponents/OrderDetailsSummary";
import OrdersSidebar from "../components/TrackOrderComponents/OrdersSidebar";
import { apiErrorMessage } from "../utils/apiErrorMessage";

export default function TrackOrderPage({ navigateToSection }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const [searchParams] = useSearchParams();

  const [activeOrders, setActiveOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lookupError, setLookupError] = useState(null);
  const [showLookupForm, setShowLookupForm] = useState(false);
  const [lastPolledAt, setLastPolledAt] = useState(null);

  const selectedOrderRef = useRef(selectedOrder);
  useEffect(() => {
    selectedOrderRef.current = selectedOrder;
  }, [selectedOrder]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Initial load runs once on mount: Check for active orders and initial URL params
  useEffect(() => {
    let isMounted = true;

    async function initializeOrders() {
      setLoading(true);
      setLookupError(null);

      const initialOrderId =
        params.id || searchParams.get("order_id") || searchParams.get("id") || "";
      const initialEmail = searchParams.get("email") || "";
      const initialPhone = searchParams.get("phone") || "";

      let ordersList = [];

      // 1. Fetch active orders for this guest session
      try {
        const queryParams = { status: "active" };
        if (initialEmail) queryParams.email = initialEmail;
        if (initialPhone) queryParams.phone = initialPhone;

        const data = await getActiveOrders(queryParams);
        if (Array.isArray(data?.orders)) {
          ordersList = data.orders;
        }
      } catch {
        ordersList = [];
      }

      // 2. If a specific order_id was requested in the URL
      let targetOrder = null;
      if (initialOrderId) {
        targetOrder = ordersList.find(
          o => (o.order_id || o.id) === initialOrderId || String(o.display_id) === initialOrderId
        );

        if (!targetOrder) {
          try {
            let singleOrder = null;
            try {
              singleOrder = await getOrderById(initialOrderId);
            } catch {
              singleOrder = await trackOrder({ order_id: initialOrderId });
            }

            if (singleOrder && (singleOrder.order_id || singleOrder.id)) {
              targetOrder = singleOrder;
              ordersList = [singleOrder, ...ordersList];
            }
          } catch {
            // Specified order not found
          }
        }
      }

      if (!isMounted) return;

      if (ordersList.length > 0) {
        setActiveOrders(ordersList);
        setSelectedOrder(targetOrder || ordersList[0]);
        setShowLookupForm(false);
        setLastPolledAt(new Date());
      } else {
        setActiveOrders([]);
        setSelectedOrder(null);
        setShowLookupForm(true);
      }

      setLoading(false);
    }

    initializeOrders();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  // Silent background fetch to update the current order and list without screen flicker
  const silentRefreshSelectedOrder = useCallback(async () => {
    const current = selectedOrderRef.current;
    if (!current) return;

    const currentStatus = current.operational_status || current.status;
    if (isTerminalStatus(currentStatus)) return;

    const targetId = current.order_id || current.id;
    if (!targetId) return;

    try {
      let updated = null;
      try {
        updated = await getOrderById(targetId);
      } catch {
        updated = await trackOrder({ order_id: targetId });
      }

      if (updated && (updated.order_id || updated.id)) {
        setSelectedOrder(updated);
        setActiveOrders(prev =>
          prev.map(ord =>
            (ord.order_id || ord.id) === (updated.order_id || updated.id) ? updated : ord
          )
        );
        setLastPolledAt(new Date());
      }
    } catch {
      // Ignore background network polling glitches
    }
  }, []);

  // ── Auto-Polling & Tab Visibility Aware Sync ───────────────────────────────
  useEffect(() => {
    if (!selectedOrder) return;

    const currentStatus = selectedOrder.operational_status || selectedOrder.status;
    if (isTerminalStatus(currentStatus)) return;

    // 10-second polling interval
    const POLL_INTERVAL_MS = 10000;
    let timerId = null;

    const startPolling = () => {
      if (!timerId) {
        timerId = setInterval(() => {
          if (document.visibilityState === "visible") {
            silentRefreshSelectedOrder();
          }
        }, POLL_INTERVAL_MS);
      }
    };

    const stopPolling = () => {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        // Immediately fetch latest state upon tab return
        silentRefreshSelectedOrder();
        startPolling();
      } else {
        stopPolling();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    startPolling();

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [selectedOrder, silentRefreshSelectedOrder]);

  // Handle manual lookup submission
  const handleManualLookup = async (payload, activeTab) => {
    setLoading(true);
    setLookupError(null);

    try {
      if (activeTab === "order_id" || payload.order_id) {
        const cleanId = payload.order_id || "";
        let data = null;
        try {
          data = await getOrderById(cleanId);
        } catch {
          data = await lookupOrder({ order_id: cleanId });
        }

        if (data && (data.order_id || data.id)) {
          const exists = activeOrders.some(
            o => (o.order_id || o.id) === (data.order_id || data.id)
          );
          const updatedList = exists ? activeOrders : [data, ...activeOrders];

          setActiveOrders(updatedList);
          setSelectedOrder(data);
          setShowLookupForm(false);
          setLastPolledAt(new Date());

          const newOrderId = data.order_id || data.id;
          if (newOrderId) {
            const url = new URL(window.location.href);
            url.searchParams.set("order_id", newOrderId);
            window.history.replaceState({}, "", url.toString());
          }
        } else {
          setLookupError(
            t("trackOrder.notFoundMessage", {
              defaultValue: "No order found matching the provided details.",
            })
          );
        }
      } else {
        // Search by email or phone via POST /store/orders
        const result = await searchActiveOrders({
          ...payload,
          status: "active",
        });

        const orders = Array.isArray(result?.orders) ? result.orders : [];

        if (orders.length > 0) {
          setActiveOrders(orders);
          setSelectedOrder(orders[0]);
          setShowLookupForm(false);
          setLastPolledAt(new Date());

          const newOrderId = orders[0].order_id || orders[0].id;
          if (newOrderId) {
            const url = new URL(window.location.href);
            url.searchParams.set("order_id", newOrderId);
            window.history.replaceState({}, "", url.toString());
          }
        } else {
          setLookupError(
            t("trackOrder.notFoundMessage", {
              defaultValue: "No active order was found matching the provided details.",
            })
          );
        }
      }
    } catch (err) {
      const errMsg = apiErrorMessage(
        err,
        t,
        t("trackOrder.notFoundMessage", {
          defaultValue: "No order found matching the provided details.",
        })
      );
      setLookupError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Instant seamless switch between orders (0ms, no network delay, no page reload)
  const handleSelectOrder = orderItem => {
    setSelectedOrder(orderItem);
    setShowLookupForm(false);
    setLastPolledAt(new Date());

    const targetId = orderItem.order_id || orderItem.id;
    if (targetId) {
      const url = new URL(window.location.href);
      url.searchParams.set("order_id", targetId);
      window.history.replaceState({}, "", url.toString());
    }
  };

  // User-triggered manual status refresh
  const handleRefreshStatus = async () => {
    if (!selectedOrder) return;
    setRefreshing(true);

    try {
      const targetId = selectedOrder.order_id || selectedOrder.id;
      let updated = null;
      try {
        updated = await getOrderById(targetId);
      } catch {
        updated = await trackOrder({ order_id: targetId });
      }

      if (updated && (updated.order_id || updated.id)) {
        setSelectedOrder(updated);
        setActiveOrders(prev =>
          prev.map(ord =>
            (ord.order_id || ord.id) === (updated.order_id || updated.id) ? updated : ord
          )
        );
        setLastPolledAt(new Date());
      }
    } catch (err) {
      console.warn("Failed to refresh order status:", err);
    } finally {
      setRefreshing(false);
    }
  };

  const handleGoToMenu = () => {
    if (navigateToSection) {
      navigateToSection("menu");
    } else {
      navigate("/#menu");
    }
  };

  const handleOpenSearchForm = () => {
    setShowLookupForm(true);
    setLookupError(null);
  };

  const isCurrentOrderActive =
    selectedOrder && !isTerminalStatus(selectedOrder.operational_status || selectedOrder.status);

  return (
    <main className="relative isolate min-h-[85vh] overflow-hidden bg-(--color-background) py-8 sm:py-12 lg:py-14 text-(--color-text-main)">
      {/* Ambient Background Glow with brand palette */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(201,109,83,0.12),transparent_35%),radial-gradient(circle_at_85%_80%,rgba(20,26,68,0.1),transparent_40%)]" />
        <div className="absolute inset-x-0 top-0 h-72 bg-linear-to-b from-(--color-component-background)/45 to-transparent" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8">
        {/* Page Title & Live Sync Badge */}
        <header className="mb-8 sm:mb-10 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-(--color-highlight)/20 bg-(--color-highlight)/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-(--color-highlight)">
              {t("trackOrder.badge", { defaultValue: "Live Order Tracking" })}
            </p>

            {isCurrentOrderActive && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-950 shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
                </span>
                <span>
                  {t("trackOrder.liveUpdatesActive", { defaultValue: "Live updates active" })}
                </span>
                {lastPolledAt && (
                  <span className="text-[0.65rem] font-semibold text-emerald-900/80">
                    •{" "}
                    {lastPolledAt.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </span>
                )}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-(--color-text-main) sm:text-4xl lg:text-5xl">
            {t("trackOrder.title", { defaultValue: "Track Your Order" })}
          </h1>
          <p className="mx-auto mt-2 sm:mt-3 max-w-xl text-xs sm:text-base leading-relaxed text-(--color-text-main)/75">
            {t("trackOrder.subtitle", {
              defaultValue:
                "View live kitchen updates, preparation status, and delivery progress for your order.",
            })}
          </p>
        </header>

        {/* Content View */}
        {loading ? (
          <div className="mx-auto max-w-xl rounded-3xl sm:rounded-4xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-8 sm:p-12 text-center shadow-[0_24px_48px_rgba(20,26,68,0.08)] backdrop-blur-md">
            <LuLoaderCircle className="mx-auto h-10 w-10 animate-spin text-(--color-highlight)" />
            <p className="mt-4 text-sm font-semibold text-(--color-text-main)/80">
              {t("trackOrder.searching", { defaultValue: "Loading orders..." })}
            </p>
          </div>
        ) : activeOrders.length > 0 && !showLookupForm ? (
          /* Master-Detail 2-Column Layout: Left Sidebar + Right Tracking Details */
          <div className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-12 lg:gap-8 items-start">
            {/* Left Column: Orders Sidebar */}
            <div className="lg:col-span-4 xl:col-span-4">
              <OrdersSidebar
                orders={activeOrders}
                selectedOrder={selectedOrder}
                onSelectOrder={handleSelectOrder}
                onSearchAnother={handleOpenSearchForm}
              />
            </div>

            {/* Right Column: Order Tracking Details */}
            <div className="lg:col-span-8 xl:col-span-8 space-y-5 sm:space-y-6">
              {selectedOrder ? (
                <>
                  {/* 1. Live Progress Stepper & Dynamic Context Cards */}
                  <OrderStatusTimeline order={selectedOrder} />

                  {/* 2. Full Order Details Breakdown */}
                  <OrderDetailsSummary order={selectedOrder} />

                  {/* 3. Action Buttons */}
                  <div className="flex flex-col items-center justify-start gap-3 pt-2 sm:flex-row">
                    <button
                      type="button"
                      id="track-order-refresh-btn"
                      onClick={handleRefreshStatus}
                      disabled={refreshing}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-(--color-highlight) px-6 py-3.5 text-sm font-bold text-(--color-background) shadow-[0_10px_24px_rgba(20,26,68,0.22)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_rgba(20,26,68,0.3)] active:scale-[0.99] disabled:opacity-50 sm:w-auto"
                    >
                      <LuRefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                      <span>
                        {t("trackOrder.actionRefresh", { defaultValue: "Refresh Status" })}
                      </span>
                    </button>

                    <button
                      type="button"
                      id="track-another-order-btn"
                      onClick={handleOpenSearchForm}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40 active:scale-[0.99] sm:w-auto"
                    >
                      <LuSearch className="h-4 w-4" />
                      <span>
                        {t("trackOrder.actionTrackAnother", {
                          defaultValue: "Search Another Order",
                        })}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={handleGoToMenu}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-(--color-highlight)/25 bg-(--color-background) px-6 py-3.5 text-sm font-semibold text-(--color-text-main) transition duration-200 hover:bg-(--color-component-background)/40 active:scale-[0.99] sm:w-auto"
                    >
                      <LuUtensils className="h-4 w-4" />
                      <span>{t("trackOrder.browseMenu", { defaultValue: "Browse Menu" })}</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="rounded-3xl border border-(--color-highlight)/15 bg-(--color-background)/90 p-8 text-center shadow-[0_16px_32px_rgba(20,26,68,0.06)]">
                  <p className="text-sm text-(--color-text-main)/80">
                    Select an order from the list on the left to view tracking details.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Search / Lookup Form View (with link back to active orders if any exist) */
          <div className="space-y-4">
            {activeOrders.length > 0 && (
              <div className="mx-auto max-w-xl text-left">
                <button
                  type="button"
                  onClick={() => setShowLookupForm(false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-(--color-highlight) transition hover:underline sm:text-sm"
                >
                  <span>
                    ←{" "}
                    {t("trackOrder.backToActiveOrders", { defaultValue: "Back to Active Orders" })}{" "}
                    ({activeOrders.length})
                  </span>
                </button>
              </div>
            )}
            <OrderLookupForm
              onLookup={handleManualLookup}
              isLoading={loading}
              error={lookupError}
            />
          </div>
        )}
      </div>
    </main>
  );
}
