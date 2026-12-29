const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

export const AUTH_ENDPOINTS = {
  signup: "/api/auth/signup",
  login: "/api/auth/login",
  forgotPassword: "/api/auth/forgot-password",
  resetPassword: "/api/auth/reset-password",
  logout: "/api/auth/logout",
};

export function getStoredToken() {
  return sessionStorage.getItem("skill_exchanger_token") || localStorage.getItem("skill_exchanger_token");
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token && options.auth !== false) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const { auth: _auth, ...fetchOptions } = options;
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
    });
  } catch {
    throw new Error("Unable to connect to the server. Please try again.");
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : { message: await response.text() };

  if (!response.ok) {
    if (response.status === 401 && options.auth !== false) {
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    throw new Error(data.message || data.error || `Request failed (${response.status}).`);
  }

  return data;
}

export { API_BASE_URL };
