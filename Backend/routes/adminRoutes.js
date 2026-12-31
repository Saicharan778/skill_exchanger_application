
import express from "express";

import {
    getDashboardOverview,
    getAllUsers,
    getUserDetails,
    updateUserStatus
} from "../controllers/adminController.js";

import {
    getAllSkills,
    createSkill,
    updateSkill,
    updateSkillStatus
} from "../controllers/adminSkillController.js";

import {
    getAllExchangeRequests,
    getExchangeRequestDetails
} from "../controllers/adminExchangeController.js";

import {
    getAllSessions,
    getSessionDetails,
    getSessionStatistics,
    cancelSessionByAdmin
} from "../controllers/adminSessionController.js";

import {
    getAllReviews,
    getReviewDetails,
    hideReview,
    restoreReview,
    getReviewStatistics
} from "../controllers/adminReviewController.js";

import {
    getAllReports,
    getReportDetails,
    assignReport,
    updateReportPriority,
    updateReportStatus,
    getReportStatistics
} from "../controllers/adminReportController.js";

import {
    getAllAuditLogs
} from "../controllers/adminAuditController.js";

import checkAuth from "../middleware/checkAuth.js";
import requireAdmin from "../middleware/requireAdmin.js";

const router = express.Router();

// Authentication and admin authorization for all admin routes
router.use(checkAuth);
router.use(requireAdmin);

// Dashboard
router.get("/dashboard", getDashboardOverview);

// User management
router.get("/users", getAllUsers);
router.get("/users/:userId", getUserDetails);
router.patch("/users/:userId/status", updateUserStatus);

// Skill management
router.get("/skills", getAllSkills);
router.post("/skills", createSkill);
router.patch("/skills/:skillId", updateSkill);
router.patch("/skills/:skillId/status", updateSkillStatus);

// Exchange request monitoring
router.get("/exchange-requests", getAllExchangeRequests);
router.get(
    "/exchange-requests/:requestId",
    getExchangeRequestDetails
);

// Session management
router.get("/sessions/statistics", getSessionStatistics);
router.get("/sessions", getAllSessions);
router.get("/sessions/:sessionId", getSessionDetails);
router.patch(
    "/sessions/:sessionId/cancel",
    cancelSessionByAdmin
);

// Review moderation
router.get("/reviews/statistics", getReviewStatistics);
router.get("/reviews", getAllReviews);
router.get("/reviews/:reviewId", getReviewDetails);
router.patch("/reviews/:reviewId/hide", hideReview);
router.patch("/reviews/:reviewId/restore", restoreReview);

// Report management
router.get("/reports/statistics", getReportStatistics);
router.get("/reports", getAllReports);
router.get("/reports/:reportId", getReportDetails);
router.patch("/reports/:reportId/assign", assignReport);
router.patch("/reports/:reportId/priority", updateReportPriority);
router.patch("/reports/:reportId/status", updateReportStatus);

// Audit logs (read-only)
router.get("/audit-logs", getAllAuditLogs);

export default router;
