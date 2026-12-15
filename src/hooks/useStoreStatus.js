import { useEffect, useState } from "react";
import { getOpenStatus } from "../utils/storeHours";

const REFRESH_MS = 30_000;
// Only "local" turns opening hours off, to test at any time.
const IS_LOCAL = (import.meta.env.VITE_APP_ENV || "").trim() === "local";

/** Whether the shop takes orders, kept up to date while the page stays open. */
export function useStoreStatus() {
  const [status, setStatus] = useState(() => getOpenStatus());

  useEffect(() => {
    const id = setInterval(() => setStatus(getOpenStatus()), REFRESH_MS);
    return () => clearInterval(id);
  }, []);

  return IS_LOCAL ? { ...status, isOpen: true } : status;
}
