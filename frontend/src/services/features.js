
import { apiRequest } from "./api";

const json = (method, body) => ({ method, body: JSON.stringify(body) });
export const userApi = {
  update: (data) => apiRequest("/api/users/profile", json("PATCH", data)),
  uploadImage: (file) => { const body = new FormData(); body.append("profileImage", file); return apiRequest("/api/users/profile/image", { method: "PATCH", body }); },
  deleteImage: () => apiRequest("/api/users/profile/image", { method: "DELETE" }),
  changePassword: (data) => apiRequest("/api/users/change-password", json("PATCH", data)),
  publicProfile: (username) => apiRequest(`/api/users/${encodeURIComponent(username)}`, { auth: false })
};
export const skillApi = {
  mine: () => apiRequest("/api/skills/my-skills"),
  browse: (params = {}) => apiRequest(`/api/skills?${new URLSearchParams(params)}`, { auth: false }),
  add: (data) => apiRequest("/api/skills", json("POST", data)),
  remove: (type, id) => apiRequest(`/api/skills/${type}/${id}`, { method: "DELETE" })
};
export const discoveryApi = {
  matches: () => apiRequest("/api/discovery/matches"),
  teachers: (skill, location = "") => apiRequest(`/api/discovery/teachers?${new URLSearchParams({skill, location})}`),
  learners: (skill, location = "") => apiRequest(`/api/discovery/learners?${new URLSearchParams({skill, location})}`)
};
export const exchangeApi = {
  sent: () => apiRequest("/api/exchange-requests/sent"),
  received: () => apiRequest("/api/exchange-requests/received"),
  send: (data) => apiRequest("/api/exchange-requests", json("POST", data)),
  accept: (id) => apiRequest(`/api/exchange-requests/${id}/accept`, {method:"PATCH"}),
  reject: (id) => apiRequest(`/api/exchange-requests/${id}/reject`, {method:"PATCH"}),
  cancel: (id) => apiRequest(`/api/exchange-requests/${id}/cancel`, {method:"PATCH"})
};
export const sessionApi = {
  mine: () => apiRequest("/api/sessions/my-sessions"),
  create: (data) => apiRequest("/api/sessions", json("POST", data)),
  reschedule: (id, data) => apiRequest(`/api/sessions/${id}/reschedule`, json("PATCH", data)),
  cancel: (id, cancellationReason = "") => apiRequest(`/api/sessions/${id}/cancel`, json("PATCH", {cancellationReason})),
  complete: (id) => apiRequest(`/api/sessions/${id}/complete`, {method:"PATCH"})
};
export const messageApi = {
  conversations: () => apiRequest("/api/messages/conversations"),
  messages: (userId, requestId) => apiRequest(`/api/messages/${userId}/${requestId}`),
  send: (data) => apiRequest("/api/messages", json("POST", data)),
  read: (userId, requestId) => apiRequest(`/api/messages/${userId}/${requestId}/read`, {method:"PATCH"})
};
export const reviewApi = {
  list: (username) => apiRequest(`/api/reviews/${encodeURIComponent(username)}`, {auth:false}),
  create: (data) => apiRequest("/api/reviews", json("POST", data))
};


export const notificationApi = {
  list: () => apiRequest("/api/notifications"),
  unreadCount: () => apiRequest("/api/notifications/unread-count"),
  markRead: (id) => apiRequest(`/api/notifications/${id}/read`, { method: "PATCH" }),
  markAllRead: () => apiRequest("/api/notifications/read-all", { method: "PATCH" }),
  delete: (id) => apiRequest(`/api/notifications/${id}`, { method: "DELETE" }),
};
