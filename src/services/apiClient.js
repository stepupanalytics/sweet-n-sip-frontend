// All backend settings come from the environment (see .env.example).
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").trim();
const PUBLISHABLE_KEY = (import.meta.env.VITE_MEDUSA_PUBLISHABLE_KEY || "").trim();
const TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS) || 12000;
const GET_RETRIES = 2;

/** True when VITE_API_BASE_URL is set. Without it the menu uses the print-menu data. */
export const isApiConfigured = Boolean(API_BASE_URL);

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function notConfiguredError() {
  const err = new Error("The API is not configured. Set VITE_API_BASE_URL in .env.local.");
  err.type = "api_not_configured";
  err.offline = true;
  return err;
}

/** fetch with a timeout. A timeout or network failure gets err.offline = true. */
async function fetchWithTimeout(url, init, timeoutMs = TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const outerSignal = init.signal;
  if (outerSignal) outerSignal.addEventListener("abort", () => controller.abort(), { once: true });
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (cause) {
    if (outerSignal?.aborted) throw cause;
    const timedOut = cause?.name === "AbortError";
    const err = new Error(
      timedOut ? "The server took too long to answer." : "Could not reach the server."
    );
    err.type = timedOut ? "timeout" : "network";
    err.offline = true;
    err.cause = cause;
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function request(path, options = {}) {
  if (!isApiConfigured) throw notConfiguredError();

  const base = API_BASE_URL.endsWith("/") ? API_BASE_URL : `${API_BASE_URL}/`;
  const url = new URL(path.replace(/^\//, ""), base);

  if (options.params && typeof options.params === "object") {
    Object.entries(options.params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.append(key, String(value));
      }
    });
  }

  const headers = {
    Accept: "application/json",
    ...options.headers,
  };

  if (PUBLISHABLE_KEY) {
    headers["x-publishable-api-key"] = PUBLISHABLE_KEY;
  }

  // eslint-disable-next-line no-unused-vars
  const { params, retries, timeoutMs, ...init } = options;
  const method = (init.method || "GET").toUpperCase();
  // Only GETs are retried: a repeated POST could place an order twice.
  const maxRetries = method === "GET" ? (retries ?? GET_RETRIES) : 0;

  let response;
  for (let attempt = 0; ; attempt += 1) {
    try {
      response = await fetchWithTimeout(url, { credentials: "include", ...init, headers }, timeoutMs);
      if (response.status >= 500 && response.status !== 503 && attempt < maxRetries) {
        await sleep(400 * 2 ** attempt);
        continue;
      }
      break;
    } catch (err) {
      if (!err.offline || attempt >= maxRetries) throw err;
      await sleep(400 * 2 ** attempt);
    }
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const err = new Error(
      errorData?.message || `Request failed with status ${response.status}: ${response.statusText}`
    );
    err.status = response.status;
    err.type = errorData?.type ?? null;
    err.code = errorData?.code ?? null;
    err.retryAfter = response.headers.get("retry-after");
    err.errors = errorData?.errors ?? null;
    err.data = errorData;
    throw err;
  }

  // DELETE /store/carts/:id/line-items/:id returns { success: true } (no JSON body issue)
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return null;
}

export const apiClient = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) =>
    request(path, {
      ...options,
      method: "POST",
      headers: { "Content-Type": "application/json", ...options?.headers },
      body: JSON.stringify(body),
    }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
  request,
};

export default apiClient;
