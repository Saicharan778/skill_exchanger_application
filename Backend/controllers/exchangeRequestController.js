
import mongoose from "mongoose";

import User from "../models/User.js";
import Skill from "../models/Skill.js";
import ExchangeRequest from "../models/ExchangeRequest.js";
import createNotification from "../utils/createNotification.js";

// Send an exchange request
export const sendRequest = async (req, res) => {
    try {
        const { receiverId, skillToTeach, skillToLearn, message } = req.body;

        if (!receiverId || !skillToTeach || !skillToLearn) {
            return res.status(400).json({
                message: "Receiver and both skill IDs are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(receiverId) ||
            !mongoose.Types.ObjectId.isValid(skillToTeach) ||
            !mongoose.Types.ObjectId.isValid(skillToLearn)
        ) {
            return res.status(400).json({
                message: "Invalid ID provided"
            });
        }

        if (receiverId === req.user._id.toString()) {
            return res.status(400).json({
                message: "You cannot send a request to yourself"
            });
        }

        if (skillToTeach === skillToLearn) {
            return res.status(400).json({
                message: "Teaching and learning skills must be different"
            });
        }

        if (message && message.trim().length > 500) {
            return res.status(400).json({
                message: "Message cannot exceed 500 characters"
            });
        }

        const [sender, receiver, teachSkill, learnSkill] = await Promise.all([
            User.findById(req.user._id),
            User.findOne({ _id: receiverId, role: "USER" }),
            Skill.findOne({ _id: skillToTeach, isActive: true }),
            Skill.findOne({ _id: skillToLearn, isActive: true })
        ]);

        if (!sender || !receiver) {
            return res.status(404).json({
                message: "Sender or receiver not found"
            });
        }

        if (!teachSkill || !learnSkill) {
            return res.status(404).json({
                message: "One or both skills were not found"
            });
        }

        const senderCanTeach = sender.skillsToTeach.some(
            (id) => id.toString() === skillToTeach
        );

        const senderWantsToLearn = sender.skillsToLearn.some(
            (id) => id.toString() === skillToLearn
        );

        const receiverCanTeach = receiver.skillsToTeach.some(
            (id) => id.toString() === skillToLearn
        );

        const receiverWantsToLearn = receiver.skillsToLearn.some(
            (id) => id.toString() === skillToTeach
        );

        if (!senderCanTeach || !senderWantsToLearn) {
            return res.status(400).json({
                message: "Selected skills do not match your skill lists"
            });
        }

        if (!receiverCanTeach || !receiverWantsToLearn) {
            return res.status(400).json({
                message: "Receiver does not have matching exchange skills"
            });
        }

        const existingRequest = await ExchangeRequest.findOne({
            sender: sender._id,
            receiver: receiver._id,
            skillToTeach,
            skillToLearn,
            status: "PENDING"
        });

        if (existingRequest) {
            return res.status(409).json({
                message: "A pending request already exists"
            });
        }

        const request = await ExchangeRequest.create({
            sender: sender._id,
            receiver: receiver._id,
            skillToTeach,
            skillToLearn,
            message: message || ""
        });

        // Notify the receiver about the new request
        await createNotification({
            recipient: receiver._id,
            sender: sender._id,
            type: "EXCHANGE_REQUEST",
            title: "New Exchange Request",
            message: `${sender.username} sent you an exchange request.`,
            relatedId: request._id
        });

        return res.status(201).json({
            message: "Exchange request sent successfully",
            request
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to send exchange request",
            error: error.message
        });
    }
};

// Get sent requests
export const getSentRequests = async (req, res) => {
    try {
        const requests = await ExchangeRequest.find({
            sender: req.user._id
        })
            .populate("receiver", "username fullName profileImage")
            .populate("skillToTeach", "name category")
            .populate("skillToLearn", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            total: requests.length,
            requests
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch sent requests",
            error: error.message
        });
    }
};

// Get received requests
export const getReceivedRequests = async (req, res) => {
    try {
        const requests = await ExchangeRequest.find({
            receiver: req.user._id
        })
            .populate("sender", "username fullName profileImage")
            .populate("skillToTeach", "name category")
            .populate("skillToLearn", "name category")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            total: requests.length,
            requests
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch received requests",
            error: error.message
        });
    }
};

// Accept or reject a received request
const updateRequestStatus = async (req, res, status) => {
    try {
        const { requestId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(requestId)) {
            return res.status(400).json({
                message: "Invalid request ID"
            });
        }

        const request = await ExchangeRequest.findOneAndUpdate(
            {
                _id: requestId,
                receiver: req.user._id,
                status: "PENDING"
            },
            {
                $set: { status }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!request) {
            return res.status(404).json({
                message: "Pending request not found"
            });
        }

        // Notify the sender about the request status
        await createNotification({
            recipient: request.sender,
            sender: request.receiver,
            type: status === "ACCEPTED"
                ? "REQUEST_ACCEPTED"
                : "REQUEST_REJECTED",
            title: status === "ACCEPTED"
                ? "Exchange Request Accepted"
                : "Exchange Request Rejected",
            message: status === "ACCEPTED"
                ? "Your exchange request has been accepted."
                : "Your exchange request has been rejected.",
            relatedId: request._id
        });

        return res.status(200).json({
            message: `Exchange request ${status.toLowerCase()} successfully`,
            request
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to update exchange request",
            error: error.message
        });
    }
};

// Accept a request
export const acceptRequest = async (req, res) => {
    return updateRequestStatus(req, res, "ACCEPTED");
};

// Reject a request
export const rejectRequest = async (req, res) => {
    return updateRequestStatus(req, res, "REJECTED");
};

// Cancel a sent request
export const cancelRequest = async (req, res) => {
    try {
        const { requestId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(requestId)) {
            return res.status(400).json({
                message: "Invalid request ID"
            });
        }

        const request = await ExchangeRequest.findOneAndUpdate(
            {
                _id: requestId,
                sender: req.user._id,
                status: "PENDING"
            },
            {
                $set: { status: "CANCELLED" }
            },
            {
                new: true
            }
        );

        if (!request) {
            return res.status(404).json({
                message: "Pending sent request not found"
            });
        }

        return res.status(200).json({
            message: "Exchange request cancelled successfully",
            request
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to cancel exchange request",
            error: error.message
        });
    }
};
