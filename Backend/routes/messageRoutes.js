import express from "express";

import {
    sendMessage,
    getConversations,
    getMessages,
    markMessagesAsRead
} from "../controllers/messageController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Send a message
router.post("/", checkAuth, sendMessage);

// Get all conversations
router.get("/conversations", checkAuth, getConversations);

// Get messages with a particular user
router.get("/:userId/:exchangeRequestId", checkAuth, getMessages);

// Mark messages as read
router.patch("/:userId/:exchangeRequestId/read", checkAuth, markMessagesAsRead);

export default router;