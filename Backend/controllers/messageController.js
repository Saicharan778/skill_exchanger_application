
import mongoose from "mongoose";

import Message from "../models/Message.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import createNotification from "../utils/createNotification.js";

// Send a message
export const sendMessage = async (req, res) => {
    try {
        const { receiverId, exchangeRequestId, content } = req.body;

        if (!receiverId || !exchangeRequestId || !content) {
            return res.status(400).json({
                message: "Receiver, exchange request and message are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(receiverId) ||
            !mongoose.Types.ObjectId.isValid(exchangeRequestId)
        ) {
            return res.status(400).json({
                message: "Invalid ID provided"
            });
        }

        if (receiverId === req.user._id.toString()) {
            return res.status(400).json({
                message: "You cannot send a message to yourself"
            });
        }

        if (typeof content !== "string" || !content.trim()) {
            return res.status(400).json({
                message: "Message cannot be empty"
            });
        }

        if (content.trim().length > 2000) {
            return res.status(400).json({
                message: "Message cannot exceed 2000 characters"
            });
        }

        const exchangeRequest = await ExchangeRequest.findOne({
            _id: exchangeRequestId,
            status: "ACCEPTED",
            $or: [
                {
                    sender: req.user._id,
                    receiver: receiverId
                },
                {
                    sender: receiverId,
                    receiver: req.user._id
                }
            ]
        });

        if (!exchangeRequest) {
            return res.status(403).json({
                message: "You cannot message this user without an accepted exchange request"
            });
        }

        const message = await Message.create({
            sender: req.user._id,
            receiver: receiverId,
            exchangeRequest: exchangeRequest._id,
            content: content.trim()
        });

        // Notify the receiver about the new message
        await createNotification({
            recipient: receiverId,
            sender: req.user._id,
            type: "NEW_MESSAGE",
            title: "New Message",
            message: `${req.user.username} sent you a message.`,
            relatedId: message._id
        });

        return res.status(201).json({
            message: "Message sent successfully",
            data: message
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to send message",
            error: error.message
        });
    }
};

// Get conversations
export const getConversations = async (req, res) => {
    try {
        const userId = req.user._id;

        const messages = await Message.find({
            $or: [
                { sender: userId },
                { receiver: userId }
            ]
        })
            .sort({ createdAt: -1 })
            .populate("sender", "username fullName profileImage")
            .populate("receiver", "username fullName profileImage")
            .populate("exchangeRequest", "status");

        const conversationMap = new Map();

        for (const message of messages) {
            const otherUser = message.sender._id.toString() === userId.toString()
                ? message.receiver
                : message.sender;

            const otherUserId = otherUser._id.toString();

            if (!conversationMap.has(otherUserId)) {
                conversationMap.set(otherUserId, {
                    user: otherUser,
                    lastMessage: message,
                    unreadCount: 0
                });
            }

            if (
                message.receiver._id.toString() === userId.toString() &&
                !message.isRead
            ) {
                conversationMap.get(otherUserId).unreadCount += 1;
            }
        }

        return res.status(200).json({
            total: conversationMap.size,
            conversations: Array.from(conversationMap.values())
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch conversations",
            error: error.message
        });
    }
};

// Get conversation messages with another user
export const getMessages = async (req, res) => {
    try {
        const { userId, exchangeRequestId } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            !mongoose.Types.ObjectId.isValid(exchangeRequestId)
        ) {
            return res.status(400).json({
                message: "Invalid user or exchange request ID"
            });
        }

        const exchangeRequest = await ExchangeRequest.findOne({
            _id: exchangeRequestId,
            status: "ACCEPTED",
            $or: [
                {
                    sender: req.user._id,
                    receiver: userId
                },
                {
                    sender: userId,
                    receiver: req.user._id
                }
            ]
        });

        if (!exchangeRequest) {
            return res.status(403).json({
                message: "Conversation is not available"
            });
        }

        const messages = await Message.find({
            exchangeRequest: exchangeRequestId,
            $or: [
                {
                    sender: req.user._id,
                    receiver: userId
                },
                {
                    sender: userId,
                    receiver: req.user._id
                }
            ]
        })
            .populate("sender", "username fullName profileImage")
            .populate("receiver", "username fullName profileImage")
            .sort({ createdAt: 1 });

        return res.status(200).json({
            total: messages.length,
            messages
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch messages",
            error: error.message
        });
    }
};

// Mark received messages as read
export const markMessagesAsRead = async (req, res) => {
    try {
        const { userId, exchangeRequestId } = req.params;

        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            !mongoose.Types.ObjectId.isValid(exchangeRequestId)
        ) {
            return res.status(400).json({
                message: "Invalid user or exchange request ID"
            });
        }

        const exchangeRequest = await ExchangeRequest.findOne({
            _id: exchangeRequestId,
            status: "ACCEPTED",
            $or: [
                {
                    sender: req.user._id,
                    receiver: userId
                },
                {
                    sender: userId,
                    receiver: req.user._id
                }
            ]
        });

        if (!exchangeRequest) {
            return res.status(403).json({
                message: "Conversation is not available"
            });
        }

        const result = await Message.updateMany(
            {
                exchangeRequest: exchangeRequestId,
                sender: userId,
                receiver: req.user._id,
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
            message: "Messages marked as read",
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to mark messages as read",
            error: error.message
        });
    }
};
