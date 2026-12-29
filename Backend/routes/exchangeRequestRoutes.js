import express from "express";

import {
    sendRequest,
    getSentRequests,
    getReceivedRequests,
    acceptRequest,
    rejectRequest,
    cancelRequest
} from "../controllers/exchangeRequestController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Send an exchange request
router.post("/", checkAuth, sendRequest);

// Get sent requests
router.get("/sent", checkAuth, getSentRequests);

// Get received requests
router.get("/received", checkAuth, getReceivedRequests);

// Accept a received request
router.patch("/:requestId/accept", checkAuth, acceptRequest);

// Reject a received request
router.patch("/:requestId/reject", checkAuth, rejectRequest);

// Cancel a sent request
router.patch("/:requestId/cancel", checkAuth, cancelRequest);

export default router;