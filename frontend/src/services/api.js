const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001"
).replace(/\/$/, "");

let accessToken = null;

export const setAccessToken = (token) => {
  accessToken = token || null;
};

export const getAccessToken = () => accessToken;

const parseResponse = async (response) => {
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    const error = new Error(
      data.message || `Request failed (${response.status})`,
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

export const apiRequest = async (path, options = {}) => {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;

  if (!isFormData && options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (accessToken && options.auth !== false) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  return parseResponse(response);
};

export const authApi = {
  register: (payload) =>
    apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
      auth: false,
    }),

  login: (payload) =>
    apiRequest("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
      auth: false,
    }),

  refresh: () =>
    apiRequest("/api/auth/refresh", {
      method: "POST",
      auth: false,
    }),

  me: () => apiRequest("/api/auth/me"),

  logout: () =>
    apiRequest("/api/auth/logout", {
      method: "POST",
      auth: false,
    }),

  forgotPassword: (payload) =>
    apiRequest("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload),
      auth: false,
    }),

  resetPassword: (payload) =>
    apiRequest("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload),
      auth: false,
    }),

  firebaseLogin: (idToken) =>
    apiRequest("/api/auth/firebase", {
      method: "POST",
      body: JSON.stringify({ idToken }),
      auth: false,
    }),
};

export const reportApi = {
  create: (payload) =>
    apiRequest("/api/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export default API_BASE_URL;
