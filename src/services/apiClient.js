import { Belqees_Backend_Url, Belqees_Storefront_X_Publishable_Api_Key } from "../utils/constants";

/**
 * Custom API Client for communicating with the Medusa Store API.
 * Centralizes base URL configuration, publishable API key authentication,
 * and error handling for all storefront endpoints.
 */
class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path, params) {
  const baseUrl = (Belqees_Backend_Url || "").replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const fullUrl = baseUrl ? `${baseUrl}${normalizedPath}` : normalizedPath;

  const url =
    baseUrl.startsWith("http://") || baseUrl.startsWith("https://")
      ? new URL(fullUrl)
      : new URL(
          fullUrl,
          typeof window !== "undefined" ? window.location.origin : "http://localhost:9000"
        );

  if (params && typeof params === "object") {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
}

async function request(path, options = {}) {
  const { params, headers = {}, body, ...fetchOptions } = options;
  const url = buildUrl(path, params);

  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (Belqees_Storefront_X_Publishable_Api_Key) {
    requestHeaders["x-publishable-api-key"] = Belqees_Storefront_X_Publishable_Api_Key;
  }

  let formattedBody = body;
  if (body && typeof body === "object" && !(body instanceof FormData)) {
    requestHeaders["Content-Type"] = "application/json";
    formattedBody = JSON.stringify(body);
  }

  const response = await fetch(url, {
    ...fetchOptions,
    headers: requestHeaders,
    body: formattedBody,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = isJson ? JSON.parse(text) : text;
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message =
      (isJson && data && (data.message || data.error)) ||
      `Request failed with status ${response.status}: ${response.statusText}`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const apiClient = {
  get: (path, options = {}) => request(path, { ...options, method: "GET" }),
  post: (path, body, options = {}) => request(path, { ...options, method: "POST", body }),
  put: (path, body, options = {}) => request(path, { ...options, method: "PUT", body }),
  patch: (path, body, options = {}) => request(path, { ...options, method: "PATCH", body }),
  delete: (path, options = {}) => request(path, { ...options, method: "DELETE" }),
  request,
};

export { ApiError };
export default apiClient;
