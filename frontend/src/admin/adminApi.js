import { apiRequest } from '../services/api';

const qs = (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''));
  const query = new URLSearchParams(clean).toString();
  return query ? `?${query}` : '';
};

const admin = (path, options = {}) => apiRequest(`/api/admin${path}`, {
  ...options,
  ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
});

export const adminApi = {
  dashboard: () => admin('/dashboard'),
  users: (params) => admin(`/users${qs(params)}`),
  user: (id) => admin(`/users/${id}`),
  updateUserStatus: (id, body) => admin(`/users/${id}/status`, { method: 'PATCH', body }),

  skills: (params) => admin(`/skills${qs(params)}`),
  createSkill: (body) => admin('/skills', { method: 'POST', body }),
  updateSkill: (id, body) => admin(`/skills/${id}`, { method: 'PATCH', body }),
  updateSkillStatus: (id, isActive) => admin(`/skills/${id}/status`, { method: 'PATCH', body: { isActive } }),

  exchangeRequests: (params) => admin(`/exchange-requests${qs(params)}`),
  exchangeRequest: (id) => admin(`/exchange-requests/${id}`),

  sessions: (params) => admin(`/sessions${qs(params)}`),
  session: (id) => admin(`/sessions/${id}`),
  sessionStatistics: () => admin('/sessions/statistics'),

  reviews: (params) => admin(`/reviews${qs(params)}`),
  review: (id) => admin(`/reviews/${id}`),
  hideReview: (id, moderationReason) => admin(`/reviews/${id}/hide`, { method: 'PATCH', body: { moderationReason } }),
  restoreReview: (id) => admin(`/reviews/${id}/restore`, { method: 'PATCH' }),
  reviewStatistics: () => admin('/reviews/statistics'),

  reports: (params) => admin(`/reports${qs(params)}`),
  report: (id) => admin(`/reports/${id}`),
  assignReport: (id) => admin(`/reports/${id}/assign`, { method: 'PATCH' }),
  updateReportPriority: (id, priority) => admin(`/reports/${id}/priority`, { method: 'PATCH', body: { priority } }),
  updateReportStatus: (id, status, adminNotes) => admin(`/reports/${id}/status`, { method: 'PATCH', body: { status, adminNotes } }),
  reportStatistics: () => admin('/reports/statistics'),

  auditLogs: (params) => admin(`/audit-logs${qs(params)}`),
};
