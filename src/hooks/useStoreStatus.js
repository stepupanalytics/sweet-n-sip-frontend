import { useEffect, useState } from "react";
import { apiClient, isApiConfigured } from "../services/apiClient";
import { getOpenStatus } from "../utils/storeHours";

const REFRESH_MS = 30_000;
// Only "local" turns opening hours off, to test at any time.
const IS_LOCAL = (import.meta.env.VITE_APP_ENV || "").trim() === "local";

/**
 * Whether the shop takes orders, kept up to date while the page stays open.
 * Contract: sweet-n-sip-backend/docs/api-reference/status.md. GET /store/status says
 * `is_open` (the one to check), `is_hours_open` and `accepting_orders`. Until it answers, or if it
 * fails, the website's own opening hours are used and ordering is assumed not paused: checkout
 * checks again anyway.
 */
export function useStoreStatus() {
  const [status, setStatus] = useState(() => getOpenStatus());
  const [acceptingOrders, setAcceptingOrders] = useState(true);
  // The backend's view of opening hours, or null until it has answered
  const [serverHoursOpen, setServerHoursOpen] = useState(null);

  useEffect(() => {
    let active = true;

    async function refresh() {
      setStatus(getOpenStatus());
      if (!isApiConfigured) return;
      try {
        const res = await apiClient.get("/store/status");
        if (!active) return;
        if (typeof res?.accepting_orders === "boolean") {
          setAcceptingOrders(res.accepting_orders);
        }
        if (typeof res?.is_hours_open === "boolean") {
          setServerHoursOpen(res.is_hours_open);
        }
      } catch {
        // Keep the last known toggle state if the status check fails; checkout still enforces it.
      }
    }

    refresh();
    const id = setInterval(refresh, REFRESH_MS);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      clearInterval(id);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const isHoursOpen = IS_LOCAL ? true : (serverHoursOpen ?? status.isOpen);
  const isOpen = isHoursOpen && acceptingOrders;
  const closedReason = !isHoursOpen ? "closed" : !acceptingOrders ? "paused" : null;

  return {
    ...status,
    isHoursOpen,
    isAcceptingOrders: acceptingOrders,
    isOpen,
    closedReason,
  };
}
