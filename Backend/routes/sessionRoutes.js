import express from "express";

import {
    createSession,
    getMySessions,
    rescheduleSession,
    cancelSession,
    completeSession
} from "../controllers/sessionController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Schedule a session
router.post("/", checkAuth, createSession);

// Get my sessions
router.get("/my-sessions", checkAuth, getMySessions);

// Reschedule a session
router.patch("/:sessionId/reschedule", checkAuth, rescheduleSession);

// Cancel a session
router.patch("/:sessionId/cancel", checkAuth, cancelSession);

// Mark a session as completed
router.patch("/:sessionId/complete", checkAuth, completeSession);

export default router;