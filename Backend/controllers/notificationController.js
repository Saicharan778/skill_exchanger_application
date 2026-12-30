import mongoose from "mongoose";

import Notification from "../models/Notification.js";

// Get all notifications
export const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user._id
        })
            .populate("sender", "username fullName profileImage")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            total: notifications.length,
            notifications
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch notifications",
            error: error.message
        });
    }
};

// Get unread notification count
export const getUnreadCount = async (req, res) => {
    try {
        const count = await Notification.countDocuments({
            recipient: req.user._id,
            isRead: false
        });

        return res.status(200).json({
            unreadCount: count
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch unread notification count",
            error: error.message
        });
    }
};

// Mark one notification as read
export const markNotificationAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                message: "Invalid notification ID"
            });
        }

        const notification = await Notification.findOne({
            _id: notificationId,
            recipient: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        if (!notification.isRead) {
            notification.isRead = true;
            notification.readAt = new Date();

            await notification.save();
        }

        return res.status(200).json({
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to mark notification as read",
            error: error.message
        });
    }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (req, res) => {
    try {
        const result = await Notification.updateMany(
            {
                recipient: req.user._id,
                isRead: false
            },
            {
                $set: {
                    isRead: true,
                    readAt: new Date()
                }
            }
        );

        return res.status(200).json({
            message: "All notifications marked as read",
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to mark all notifications as read",
            error: error.message
        });
    }
};

// Delete one notification
export const deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                message: "Invalid notification ID"
            });
        }

        const notification = await Notification.findOneAndDelete({
            _id: notificationId,
            recipient: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            message: "Notification deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to delete notification",
            error: error.message
        });
    }
};