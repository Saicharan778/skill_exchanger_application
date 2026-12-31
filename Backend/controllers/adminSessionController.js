
import mongoose from "mongoose";

import Session from "../models/Session.js";
import User from "../models/User.js";
import Skill from "../models/Skill.js";
import AuditLog from "../models/AuditLog.js";
import createNotification from "../utils/createNotification.js";

const SESSION_STATUSES = [
    "SCHEDULED",
    "COMPLETED",
    "CANCELLED"
];

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get all sessions with pagination, search and filters
export const getAllSessions = async (req, res) => {
    try {
        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(
                1,
                Number.parseInt(req.query.limit, 10) || 10
            )
        );

        const {
            search,
            status,
            startDate,
            endDate,
            upcoming
        } = req.query;

        const filter = {};

        if (status) {
            const normalizedStatus = status.toUpperCase();

            if (!SESSION_STATUSES.includes(normalizedStatus)) {
                return res.status(400).json({
                    message: "Invalid session status"
                });
            }

            filter.status = normalizedStatus;
        }

        if (startDate || endDate) {
            filter.scheduledAt = {};

            if (startDate) {
                const start = new Date(startDate);

                if (Number.isNaN(start.getTime())) {
                    return res.status(400).json({
                        message: "Invalid start date"
                    });
                }

                start.setUTCHours(0, 0, 0, 0);
                filter.scheduledAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (Number.isNaN(end.getTime())) {
                    return res.status(400).json({
                        message: "Invalid end date"
                    });
                }

                end.setUTCHours(23, 59, 59, 999);
                filter.scheduledAt.$lte = end;
            }

            if (
                filter.scheduledAt.$gte &&
                filter.scheduledAt.$lte &&
                filter.scheduledAt.$gte > filter.scheduledAt.$lte
            ) {
                return res.status(400).json({
                    message: "Start date cannot be after end date"
                });
            }
        }

        if (upcoming !== undefined) {
            if (!["true", "false"].includes(upcoming)) {
                return res.status(400).json({
                    message: "Upcoming must be true or false"
                });
            }

            if (upcoming === "true") {
                if (status && status.toUpperCase() !== "SCHEDULED") {
                    return res.status(400).json({
                        message: "Upcoming sessions can only have SCHEDULED status"
                    });
                }

                filter.status = "SCHEDULED";

                filter.scheduledAt = {
                    ...filter.scheduledAt,
                    $gte: new Date()
                };
            }
        }

        if (search && search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            const [matchingUsers, matchingSkills] =
                await Promise.all([
                    User.find({
                        $or: [
                            { username: searchRegex },
                            { fullName: searchRegex },
                            { email: searchRegex }
                        ]
                    }).distinct("_id"),

                    Skill.find({
                        $or: [
                            { name: searchRegex },
                            { category: searchRegex }
                        ]
                    }).distinct("_id")
                ]);

            filter.$or = [
                { teacher: { $in: matchingUsers } },
                { learner: { $in: matchingUsers } },
                { skill: { $in: matchingSkills } }
            ];
        }

        const [sessions, totalSessions] = await Promise.all([
            Session.find(filter)
                .populate(
                    "teacher",
                    "username fullName email profileImage isActive"
                )
                .populate(
                    "learner",
                    "username fullName email profileImage isActive"
                )
                .populate("skill", "name category")
                .populate("exchangeRequest", "status message")
                .sort({ scheduledAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Session.countDocuments(filter)
        ]);

        return res.status(200).json({
            message: "Sessions fetched successfully",

            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalSessions / limit),
                totalSessions,
                limit
            },

            filters: {
                status: status || "ALL",
                startDate: startDate || null,
                endDate: endDate || null,
                upcoming: upcoming === "true"
            },

            sessions
        });

    } catch (error) {
        console.error("Admin get all sessions error:", error);

        return res.status(500).json({
            message: "Failed to fetch sessions"
        });
    }
};

// Get individual session details
export const getSessionDetails = async (req, res) => {
    try {
        const { sessionId } = req.params;

        if (!mongoose.isValidObjectId(sessionId)) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        const session = await Session.findById(sessionId)
            .populate(
                "teacher",
                "username fullName email profileImage bio location isActive"
            )
            .populate(
                "learner",
                "username fullName email profileImage bio location isActive"
            )
            .populate(
                "skill",
                "name category description isActive"
            )
            .populate(
                "exchangeRequest",
                "sender receiver skillToTeach skillToLearn status message createdAt"
            )
            .lean();

        if (!session) {
            return res.status(404).json({
                message: "Session not found"
            });
        }

        return res.status(200).json({
            message: "Session details fetched successfully",
            session
        });

    } catch (error) {
        console.error("Admin get session details error:", error);

        return res.status(500).json({
            message: "Failed to fetch session details"
        });
    }
};

// Get session statistics and monthly analytics
export const getSessionStatistics = async (req, res) => {
    try {
        const now = new Date();

        const monthStart = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth(),
            1
        ));

        const nextMonthStart = new Date(Date.UTC(
            now.getUTCFullYear(),
            now.getUTCMonth() + 1,
            1
        ));

        const [
            totalSessions,
            scheduledSessions,
            completedSessions,
            cancelledSessions,
            upcomingSessions,
            overdueSessions,
            monthlyCreatedSessions,
            monthlyCompletedSessions,
            monthlyCancelledSessions,
            averageDuration
        ] = await Promise.all([
            Session.countDocuments(),

            Session.countDocuments({
                status: "SCHEDULED"
            }),

            Session.countDocuments({
                status: "COMPLETED"
            }),

            Session.countDocuments({
                status: "CANCELLED"
            }),

            Session.countDocuments({
                status: "SCHEDULED",
                scheduledAt: { $gte: now }
            }),

            Session.countDocuments({
                status: "SCHEDULED",
                scheduledAt: { $lt: now }
            }),

            Session.countDocuments({
                createdAt: {
                    $gte: monthStart,
                    $lt: nextMonthStart
                }
            }),

            Session.countDocuments({
                status: "COMPLETED",
                updatedAt: {
                    $gte: monthStart,
                    $lt: nextMonthStart
                }
            }),

            Session.countDocuments({
                status: "CANCELLED",
                updatedAt: {
                    $gte: monthStart,
                    $lt: nextMonthStart
                }
            }),

            Session.aggregate([
                {
                    $match: {
                        status: "COMPLETED"
                    }
                },
                {
                    $group: {
                        _id: null,
                        averageDuration: {
                            $avg: "$duration"
                        }
                    }
                }
            ])
        ]);

        const averageSessionDuration =
            averageDuration.length > 0
                ? Number(
                    averageDuration[0].averageDuration.toFixed(2)
                )
                : 0;

        return res.status(200).json({
            message: "Session statistics fetched successfully",

            overview: {
                totalSessions,
                scheduledSessions,
                completedSessions,
                cancelledSessions,
                upcomingSessions,
                overdueSessions
            },

            monthlyAnalytics: {
                month: monthStart.toISOString(),
                sessionsCreated: monthlyCreatedSessions,
                sessionsCompleted: monthlyCompletedSessions,
                sessionsCancelled: monthlyCancelledSessions
            },

            performance: {
                averageCompletedSessionDuration:
                    averageSessionDuration
            }
        });

    } catch (error) {
        console.error("Admin session statistics error:", error);

        return res.status(500).json({
            message: "Failed to fetch session statistics"
        });
    }
};

// Cancel a scheduled session as administrator
export const cancelSessionByAdmin = async (req, res) => {
    let mongoSession;

    try {
        const { sessionId } = req.params;
        const { cancellationReason } = req.body;

        if (!mongoose.isValidObjectId(sessionId)) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        if (
            typeof cancellationReason !== "string" ||
            !cancellationReason.trim()
        ) {
            return res.status(400).json({
                message: "Cancellation reason is required"
            });
        }

        const reason = cancellationReason.trim();

        if (reason.length > 300) {
            return res.status(400).json({
                message: "Cancellation reason cannot exceed 300 characters"
            });
        }

        mongoSession = await mongoose.startSession();

        let cancelledSession;

        await mongoSession.withTransaction(async () => {
            const existingSession = await Session.findOne({
                _id: sessionId,
                status: "SCHEDULED"
            }).session(mongoSession);

            if (!existingSession) {
                throw new Error("SESSION_NOT_FOUND_OR_NOT_SCHEDULED");
            }

            const previousStatus = existingSession.status;

            cancelledSession = await Session.findOneAndUpdate(
                {
                    _id: sessionId,
                    status: "SCHEDULED"
                },
                {
                    $set: {
                        status: "CANCELLED",
                        cancellationReason: reason,
                        reminderSentAt: null
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session: mongoSession
                }
            );

            if (!cancelledSession) {
                throw new Error("SESSION_NOT_FOUND_OR_NOT_SCHEDULED");
            }

            await AuditLog.create(
                [
                    {
                        actor: req.user._id,
                        action: "SESSION_INTERVENTION",
                        entityType: "SESSION",
                        entityId: existingSession._id,
                        details: {
                            intervention: "ADMIN_CANCELLED_SESSION",
                            previousStatus,
                            newStatus: "CANCELLED",
                            teacher: existingSession.teacher,
                            learner: existingSession.learner
                        },
                        reason,
                        ip: req.ip || "",
                        userAgent: req.get("user-agent") || ""
                    }
                ],
                {
                    session: mongoSession
                }
            );
        });

        const participants = [
            cancelledSession.teacher,
            cancelledSession.learner
        ];

        await Promise.all(
            participants.map((recipient) =>
                createNotification({
                    recipient,
                    sender: req.user._id,
                    type: "SESSION_CANCELLED_BY_ADMIN",
                    title: "Session cancelled by administrator",
                    message: `Your scheduled session was cancelled by an administrator. Reason: ${reason}`,
                    relatedId: cancelledSession._id
                })
            )
        );

        return res.status(200).json({
            message: "Session cancelled successfully by administrator",
            session: cancelledSession
        });

    } catch (error) {
        console.error("Admin cancel session error:", error);

        if (error.message === "SESSION_NOT_FOUND_OR_NOT_SCHEDULED") {
            return res.status(404).json({
                message: "Session not found or is no longer scheduled"
            });
        }

        return res.status(500).json({
            message: "Failed to cancel session"
        });

    } finally {
        if (mongoSession) {
            await mongoSession.endSession();
        }
    }
};
