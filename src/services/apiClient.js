import {
  Belqees_Backend_Url,
  Belqees_Storefront_X_Publishable_Api_Key,
} from "../utils/constants.js";

export async function request(path, options = {}) {
  const url = new URL(path, Belqees_Backend_Url);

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

  if (Belqees_Storefront_X_Publishable_Api_Key) {
    headers["x-publishable-api-key"] = Belqees_Storefront_X_Publishable_Api_Key;
  }

  const response = await fetch(url, {
    credentials: "include",
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    const err = new Error(
      errorData?.message || `Request failed with status ${response.status}: ${response.statusText}`
    );
    err.status = response.status;
    err.type = errorData?.type ?? null;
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
