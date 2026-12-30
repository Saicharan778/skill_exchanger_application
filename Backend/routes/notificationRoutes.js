import express from "express";

import {
    getNotifications,
    getUnreadCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} from "../controllers/notificationController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Get all notifications
router.get("/", checkAuth, getNotifications);

// Get unread notification count
router.get("/unread-count", checkAuth, getUnreadCount);

// Mark all notifications as read
router.patch("/read-all", checkAuth, markAllNotificationsAsRead);

// Mark one notification as read
router.patch("/:notificationId/read", checkAuth, markNotificationAsRead);

// Delete one notification
router.delete("/:notificationId", checkAuth, deleteNotification);

export default router;