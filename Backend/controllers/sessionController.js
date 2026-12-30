
import mongoose from "mongoose";

import Session from "../models/Session.js";
import ExchangeRequest from "../models/ExchangeRequest.js";

// Check whether a participant has another scheduled session at the same time
const hasScheduleConflict = async (userIds, scheduledAt, duration, excludeId = null) => {
    const sessionEnd = new Date(
        scheduledAt.getTime() + duration * 60 * 1000
    );

    const query = {
        status: "SCHEDULED",
        scheduledAt: { $lt: sessionEnd },
        $or: [
            { teacher: { $in: userIds } },
            { learner: { $in: userIds } }
        ]
    };

    if (excludeId) {
        query._id = { $ne: excludeId };
    }

    const sessions = await Session.find(query);

    return sessions.some((session) => {
        const existingEnd = new Date(
            session.scheduledAt.getTime() + session.duration * 60 * 1000
        );

        return existingEnd > scheduledAt;
    });
};

// Schedule a session
export const createSession = async (req, res) => {
    try {
        const {
            exchangeRequestId,
            skillId,
            scheduledAt,
            duration,
            meetingLink,
            notes
        } = req.body;

        if (!exchangeRequestId || !skillId || !scheduledAt || !duration) {
            return res.status(400).json({
                message: "Exchange request, skill, date and duration are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(exchangeRequestId) ||
            !mongoose.Types.ObjectId.isValid(skillId)
        ) {
            return res.status(400).json({
                message: "Invalid ID provided"
            });
        }

        const sessionDate = new Date(scheduledAt);
        const sessionDuration = Number(duration);

        if (Number.isNaN(sessionDate.getTime()) || sessionDate <= new Date()) {
            return res.status(400).json({
                message: "Session must be scheduled for a future date"
            });
        }

        if (
            !Number.isInteger(sessionDuration) ||
            sessionDuration < 15 ||
            sessionDuration > 240
        ) {
            return res.status(400).json({
                message: "Duration must be between 15 and 240 minutes"
            });
        }

        if (meetingLink && meetingLink.trim()) {
            try {
                const url = new URL(meetingLink);

                if (!["http:", "https:"].includes(url.protocol)) {
                    throw new Error("Invalid protocol");
                }
            } catch {
                return res.status(400).json({
                    message: "Please provide a valid meeting URL"
                });
            }
        }

        if (notes && notes.trim().length > 500) {
            return res.status(400).json({
                message: "Notes cannot exceed 500 characters"
            });
        }

        const request = await ExchangeRequest.findOne({
            _id: exchangeRequestId,
            status: "ACCEPTED",
            $or: [
                { sender: req.user._id },
                { receiver: req.user._id }
            ]
        });

        if (!request) {
            return res.status(404).json({
                message: "Accepted exchange request not found"
            });
        }

        let teacher;
        let learner;

        if (skillId === request.skillToTeach.toString()) {
            teacher = request.sender;
            learner = request.receiver;
        } else if (skillId === request.skillToLearn.toString()) {
            teacher = request.receiver;
            learner = request.sender;
        } else {
            return res.status(400).json({
                message: "Selected skill is not part of this exchange request"
            });
        }

        const hasConflict = await hasScheduleConflict(
            [teacher, learner],
            sessionDate,
            sessionDuration
        );

        if (hasConflict) {
            return res.status(409).json({
                message: "A participant already has another session at this time"
            });
        }

        const session = await Session.create({
            exchangeRequest: request._id,
            teacher,
            learner,
            skill: skillId,
            scheduledAt: sessionDate,
            duration: sessionDuration,
            meetingLink: meetingLink?.trim() || "",
            notes: notes?.trim() || ""
        });

        return res.status(201).json({
            message: "Session scheduled successfully",
            session
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to schedule session",
            error: error.message
        });
    }
};

// Get my sessions
export const getMySessions = async (req, res) => {
    try {
        const { status } = req.query;

        const query = {
            $or: [
                { teacher: req.user._id },
                { learner: req.user._id }
            ]
        };

        if (status) {
            if (!["SCHEDULED", "COMPLETED", "CANCELLED"].includes(status)) {
                return res.status(400).json({
                    message: "Invalid session status"
                });
            }

            query.status = status;
        }

        const sessions = await Session.find(query)
            .populate("teacher", "username fullName profileImage")
            .populate("learner", "username fullName profileImage")
            .populate("skill", "name category")
            .populate("exchangeRequest")
            .sort({ scheduledAt: 1 });

        return res.status(200).json({
            total: sessions.length,
            sessions
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch sessions",
            error: error.message
        });
    }
};

// Reschedule a session
export const rescheduleSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { scheduledAt, duration } = req.body;

        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        if (!scheduledAt) {
            return res.status(400).json({
                message: "New session date is required"
            });
        }

        const sessionDate = new Date(scheduledAt);

        if (Number.isNaN(sessionDate.getTime()) || sessionDate <= new Date()) {
            return res.status(400).json({
                message: "Session must be scheduled for a future date"
            });
        }

        const session = await Session.findOne({
            _id: sessionId,
            status: "SCHEDULED",
            $or: [
                { teacher: req.user._id },
                { learner: req.user._id }
            ]
        });

        if (!session) {
            return res.status(404).json({
                message: "Scheduled session not found"
            });
        }

        const newDuration = duration === undefined
            ? session.duration
            : Number(duration);

        if (
            !Number.isInteger(newDuration) ||
            newDuration < 15 ||
            newDuration > 240
        ) {
            return res.status(400).json({
                message: "Duration must be between 15 and 240 minutes"
            });
        }

        const hasConflict = await hasScheduleConflict(
            [session.teacher, session.learner],
            sessionDate,
            newDuration,
            session._id
        );

        if (hasConflict) {
            return res.status(409).json({
                message: "A participant already has another session at this time"
            });
        }

        session.scheduledAt = sessionDate;
        session.duration = newDuration;
        session.reminderSentAt = null;

        await session.save();

        return res.status(200).json({
            message: "Session rescheduled successfully",
            session
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to reschedule session",
            error: error.message
        });
    }
};

// Cancel a session
export const cancelSession = async (req, res) => {
    try {
        const { sessionId } = req.params;
        const { cancellationReason } = req.body;

        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        if (
            cancellationReason &&
            cancellationReason.trim().length > 300
        ) {
            return res.status(400).json({
                message: "Cancellation reason cannot exceed 300 characters"
            });
        }

        const session = await Session.findOneAndUpdate(
            {
                _id: sessionId,
                status: "SCHEDULED",
                $or: [
                    { teacher: req.user._id },
                    { learner: req.user._id }
                ]
            },
            {
                $set: {
                    status: "CANCELLED",
                    cancellationReason: cancellationReason?.trim() || ""
                }
            },
            {
                new: true
            }
        );

        if (!session) {
            return res.status(404).json({
                message: "Scheduled session not found"
            });
        }

        return res.status(200).json({
            message: "Session cancelled successfully",
            session
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to cancel session",
            error: error.message
        });
    }
};

// Mark a session as completed (teacher only)
export const completeSession = async (req, res) => {
    try {
        const { sessionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        const session = await Session.findOneAndUpdate(
            {
                _id: sessionId,
                teacher: req.user._id,
                status: "SCHEDULED",
                scheduledAt: { $lte: new Date() }
            },
            {
                $set: { status: "COMPLETED" }
            },
            {
                new: true
            }
        );

        if (!session) {
            return res.status(404).json({
                message: "Eligible scheduled session not found"
            });
        }

        return res.status(200).json({
            message: "Session marked as completed",
            session
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to complete session",
            error: error.message
        });
    }
};
