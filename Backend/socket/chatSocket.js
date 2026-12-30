import mongoose from "mongoose";

import ExchangeRequest from "../models/ExchangeRequest.js";
import Message from "../models/Message.js";
import createNotification from "../utils/createNotification.js";

const chatSocket = (io) => {
    io.on("connection", (socket) => {
        console.log(`User connected: ${socket.user._id}`);

        // Join the user's private notification room
        const userRoom = `user_${socket.user._id}`;
        socket.join(userRoom);

        // Join a private conversation room
        socket.on("join_conversation", async (data, callback) => {
            try {
                const { exchangeRequestId } = data || {};

                if (!exchangeRequestId) {
                    return callback?.({
                        success: false,
                        message: "Exchange request ID is required"
                    });
                }

                if (!mongoose.Types.ObjectId.isValid(exchangeRequestId)) {
                    return callback?.({
                        success: false,
                        message: "Invalid exchange request ID"
                    });
                }

                const request = await ExchangeRequest.findOne({
                    _id: exchangeRequestId,
                    status: "ACCEPTED",
                    $or: [
                        { sender: socket.user._id },
                        { receiver: socket.user._id }
                    ]
                });

                if (!request) {
                    return callback?.({
                        success: false,
                        message: "You are not authorized to join this conversation"
                    });
                }

                const roomId = `exchange_${exchangeRequestId}`;

                socket.join(roomId);

                return callback?.({
                    success: true,
                    message: "Joined conversation successfully",
                    roomId
                });

            } catch (error) {
                console.error("Join conversation error:", error.message);

                return callback?.({
                    success: false,
                    message: "Failed to join conversation"
                });
            }
        });

        // Send a real-time message
        socket.on("send_message", async (data, callback) => {
            try {
                const {
                    receiverId,
                    exchangeRequestId,
                    content
                } = data || {};

                if (!receiverId || !exchangeRequestId || !content) {
                    return callback?.({
                        success: false,
                        message: "Receiver, exchange request and message are required"
                    });
                }

                if (
                    !mongoose.Types.ObjectId.isValid(receiverId) ||
                    !mongoose.Types.ObjectId.isValid(exchangeRequestId)
                ) {
                    return callback?.({
                        success: false,
                        message: "Invalid ID provided"
                    });
                }

                if (receiverId === socket.user._id.toString()) {
                    return callback?.({
                        success: false,
                        message: "You cannot message yourself"
                    });
                }

                if (typeof content !== "string" || !content.trim()) {
                    return callback?.({
                        success: false,
                        message: "Message cannot be empty"
                    });
                }

                if (content.trim().length > 2000) {
                    return callback?.({
                        success: false,
                        message: "Message cannot exceed 2000 characters"
                    });
                }

                const exchangeRequest = await ExchangeRequest.findOne({
                    _id: exchangeRequestId,
                    status: "ACCEPTED",
                    $or: [
                        {
                            sender: socket.user._id,
                            receiver: receiverId
                        },
                        {
                            sender: receiverId,
                            receiver: socket.user._id
                        }
                    ]
                });

                if (!exchangeRequest) {
                    return callback?.({
                        success: false,
                        message: "You are not authorized to message this user"
                    });
                }

                const roomId = `exchange_${exchangeRequestId}`;

                if (!socket.rooms.has(roomId)) {
                    return callback?.({
                        success: false,
                        message: "Join the conversation before sending messages"
                    });
                }

                const message = await Message.create({
                    sender: socket.user._id,
                    receiver: receiverId,
                    exchangeRequest: exchangeRequestId,
                    content: content.trim()
                });

                await message.populate([
                    {
                        path: "sender",
                        select: "username fullName profileImage"
                    },
                    {
                        path: "receiver",
                        select: "username fullName profileImage"
                    }
                ]);

                await createNotification({
                    recipient: receiverId,
                    sender: socket.user._id,
                    type: "NEW_MESSAGE",
                    title: "New Message",
                    message: `${socket.user.username} sent you a message.`,
                    relatedId: message._id
                });

                socket.to(roomId).emit("new_message", message);

                return callback?.({
                    success: true,
                    message: "Message sent successfully",
                    data: message
                });

            } catch (error) {
                console.error("Send message error:", error.message);

                return callback?.({
                    success: false,
                    message: "Failed to send message"
                });
            }
        });

        // Handle disconnection
        socket.on("disconnect", () => {
            console.log(`User disconnected: ${socket.user._id}`);
        });
    });
};

export default chatSocket;