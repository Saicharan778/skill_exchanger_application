
import mongoose from "mongoose";

import Report from "../models/Report.js";
import User from "../models/User.js";
import Review from "../models/Review.js";
import Session from "../models/Session.js";
import AuditLog from "../models/AuditLog.js";

const REPORT_STATUSES = [
    "PENDING",
    "UNDER_REVIEW",
    "RESOLVED",
    "DISMISSED"
];

const REPORT_PRIORITIES = [
    "LOW",
    "MEDIUM",
    "HIGH"
];

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get all reports with pagination, search and filters
export const getAllReports = async (req, res) => {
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
            priority,
            targetType,
            startDate,
            endDate
        } = req.query;

        const filter = {};

        if (status) {
            const normalizedStatus = status.toUpperCase();

            if (!REPORT_STATUSES.includes(normalizedStatus)) {
                return res.status(400).json({
                    message: "Invalid report status"
                });
            }

            filter.status = normalizedStatus;
        }

        if (priority) {
            const normalizedPriority = priority.toUpperCase();

            if (!REPORT_PRIORITIES.includes(normalizedPriority)) {
                return res.status(400).json({
                    message: "Invalid report priority"
                });
            }

            filter.priority = normalizedPriority;
        }

        if (targetType) {
            const normalizedType = targetType.toUpperCase();

            if (!["USER", "REVIEW", "SESSION"].includes(normalizedType)) {
                return res.status(400).json({
                    message: "Invalid report target type"
                });
            }

            filter.targetType = normalizedType;
        }

        // Date filtering
        if (startDate || endDate) {
            filter.createdAt = {};

            if (startDate) {
                const start = new Date(startDate);

                if (Number.isNaN(start.getTime())) {
                    return res.status(400).json({
                        message: "Invalid start date"
                    });
                }

                start.setUTCHours(0, 0, 0, 0);
                filter.createdAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (Number.isNaN(end.getTime())) {
                    return res.status(400).json({
                        message: "Invalid end date"
                    });
                }

                end.setUTCHours(23, 59, 59, 999);
                filter.createdAt.$lte = end;
            }

            if (
                filter.createdAt.$gte &&
                filter.createdAt.$lte &&
                filter.createdAt.$gte > filter.createdAt.$lte
            ) {
                return res.status(400).json({
                    message: "Start date cannot be after end date"
                });
            }
        }

        // Search report descriptions and related users
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            const matchingUsers = await User.find({
                $or: [
                    { username: searchRegex },
                    { fullName: searchRegex },
                    { email: searchRegex }
                ]
            }).distinct("_id");

            const matchingReviews = await Review.find({
                comment: searchRegex
            }).distinct("_id");

            const matchingSessions = await Session.find({
                notes: searchRegex
            }).distinct("_id");

            filter.$or = [
                { description: searchRegex },
                { category: searchRegex },
                {
                    targetType: "USER",
                    targetId: { $in: matchingUsers }
                },
                {
                    targetType: "REVIEW",
                    targetId: { $in: matchingReviews }
                },
                {
                    targetType: "SESSION",
                    targetId: { $in: matchingSessions }
                },
                { reporter: { $in: matchingUsers } }
            ];
        }

        const [reports, totalReports] = await Promise.all([
            Report.find(filter)
                .populate(
                    "reporter",
                    "username fullName email profileImage"
                )
                .populate({
                    path: "targetId",
                    select: "username fullName email profileImage comment rating scheduledAt status notes"
                })
                .populate(
                    "assignedTo",
                    "username fullName email"
                )
                .populate(
                    "resolvedBy",
                    "username fullName"
                )
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Report.countDocuments(filter)
        ]);

        return res.status(200).json({
            message: "Reports fetched successfully",

            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalReports / limit),
                totalReports,
                limit
            },

            reports
        });

    } catch (error) {
        console.error("Admin get all reports error:", error);

        return res.status(500).json({
            message: "Failed to fetch reports"
        });
    }
};

// Get individual report details
export const getReportDetails = async (req, res) => {
    try {
        const { reportId } = req.params;

        if (!mongoose.isValidObjectId(reportId)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        const report = await Report.findById(reportId)
            .populate(
                "reporter",
                "username fullName email profileImage bio isActive"
            )
            .populate({
                path: "targetId",
                select: "username fullName email profileImage bio comment rating scheduledAt duration status notes cancellationReason"
            })
            .populate(
                "assignedTo",
                "username fullName email"
            )
            .populate(
                "resolvedBy",
                "username fullName"
            )
            .lean();

        if (!report) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        return res.status(200).json({
            message: "Report details fetched successfully",
            report
        });

    } catch (error) {
        console.error("Admin get report details error:", error);

        return res.status(500).json({
            message: "Failed to fetch report details"
        });
    }
};

// Assign report to the administrator
export const assignReport = async (req, res) => {
    let mongoSession;

    try {
        const { reportId } = req.params;

        if (!mongoose.isValidObjectId(reportId)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        mongoSession = await mongoose.startSession();

        let updatedReport;

        await mongoSession.withTransaction(async () => {
            const report = await Report.findById(reportId)
                .session(mongoSession);

            if (!report) {
                throw new Error("REPORT_NOT_FOUND");
            }

            if (
                report.status === "RESOLVED" ||
                report.status === "DISMISSED"
            ) {
                throw new Error("REPORT_ALREADY_CLOSED");
            }

            const previousStatus = report.status;
            const previousAssignedTo = report.assignedTo;

            const assignmentChanged =
                !previousAssignedTo ||
                previousAssignedTo.toString() !== req.user._id.toString();

            const statusChanged = previousStatus !== "UNDER_REVIEW";

            if (!assignmentChanged && !statusChanged) {
                updatedReport = report;
                return;
            }

            report.assignedTo = req.user._id;
            report.status = "UNDER_REVIEW";

            await report.save({ session: mongoSession });

            updatedReport = report;

            await AuditLog.create(
                [
                    {
                        actor: req.user._id,
                        action: "REPORT_ASSIGNED",
                        entityType: "REPORT",
                        entityId: report._id,
                        details: {
                            previousStatus,
                            newStatus: report.status,
                            previousAssignedTo,
                            newAssignedTo: req.user._id
                        },
                        ip: req.ip || "",
                        userAgent: req.get("user-agent") || ""
                    }
                ],
                {
                    session: mongoSession
                }
            );
        });

        return res.status(200).json({
            message: "Report assigned successfully",
            report: updatedReport
        });

    } catch (error) {
        console.error("Admin assign report error:", error);

        if (error.message === "REPORT_NOT_FOUND") {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (error.message === "REPORT_ALREADY_CLOSED") {
            return res.status(409).json({
                message: "A closed report cannot be assigned"
            });
        }

        return res.status(500).json({
            message: "Failed to assign report"
        });

    } finally {
        if (mongoSession) {
            await mongoSession.endSession();
        }
    }
};

// Update report priority
export const updateReportPriority = async (req, res) => {
    let mongoSession;

    try {
        const { reportId } = req.params;
        const { priority } = req.body;

        if (!mongoose.isValidObjectId(reportId)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        if (
            typeof priority !== "string" ||
            !REPORT_PRIORITIES.includes(priority.toUpperCase())
        ) {
            return res.status(400).json({
                message: "Priority must be LOW, MEDIUM or HIGH"
            });
        }

        const normalizedPriority = priority.toUpperCase();

        mongoSession = await mongoose.startSession();

        let updatedReport;

        await mongoSession.withTransaction(async () => {
            const report = await Report.findById(reportId)
                .session(mongoSession);

            if (!report) {
                throw new Error("REPORT_NOT_FOUND");
            }

            if (
                report.status === "RESOLVED" ||
                report.status === "DISMISSED"
            ) {
                throw new Error("REPORT_ALREADY_CLOSED");
            }

            const previousPriority = report.priority;

            if (previousPriority === normalizedPriority) {
                updatedReport = report;
                return;
            }

            report.priority = normalizedPriority;

            await report.save({ session: mongoSession });

            updatedReport = report;

            await AuditLog.create(
                [
                    {
                        actor: req.user._id,
                        action: "REPORT_PRIORITY_UPDATED",
                        entityType: "REPORT",
                        entityId: report._id,
                        details: {
                            previousPriority,
                            newPriority: normalizedPriority
                        },
                        ip: req.ip || "",
                        userAgent: req.get("user-agent") || ""
                    }
                ],
                {
                    session: mongoSession
                }
            );
        });

        return res.status(200).json({
            message: "Report priority updated successfully",
            report: updatedReport
        });

    } catch (error) {
        console.error("Admin update report priority error:", error);

        if (error.message === "REPORT_NOT_FOUND") {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (error.message === "REPORT_ALREADY_CLOSED") {
            return res.status(409).json({
                message: "Priority cannot be changed for a closed report"
            });
        }

        return res.status(500).json({
            message: "Failed to update report priority"
        });

    } finally {
        if (mongoSession) {
            await mongoSession.endSession();
        }
    }
};

// Update investigation status and admin notes
export const updateReportStatus = async (req, res) => {
    let mongoSession;

    try {
        const { reportId } = req.params;
        const { status, adminNotes } = req.body;

        if (!mongoose.isValidObjectId(reportId)) {
            return res.status(400).json({
                message: "Invalid report ID"
            });
        }

        if (
            typeof status !== "string" ||
            !REPORT_STATUSES.includes(status.toUpperCase())
        ) {
            return res.status(400).json({
                message: "Invalid report status"
            });
        }

        const normalizedStatus = status.toUpperCase();

        if (
            adminNotes !== undefined &&
            (
                typeof adminNotes !== "string" ||
                adminNotes.trim().length > 2000
            )
        ) {
            return res.status(400).json({
                message: "Admin notes must be a string and cannot exceed 2000 characters"
            });
        }

        if (
            ["RESOLVED", "DISMISSED"].includes(normalizedStatus) &&
            (
                typeof adminNotes !== "string" ||
                !adminNotes.trim()
            )
        ) {
            return res.status(400).json({
                message: "Investigation notes are required to close a report"
            });
        }

        const normalizedNotes =
            adminNotes === undefined ? undefined : adminNotes.trim();

        mongoSession = await mongoose.startSession();

        let updatedReport;

        await mongoSession.withTransaction(async () => {
            const report = await Report.findById(reportId)
                .session(mongoSession);

            if (!report) {
                throw new Error("REPORT_NOT_FOUND");
            }

            if (
                report.status === "RESOLVED" ||
                report.status === "DISMISSED"
            ) {
                throw new Error("REPORT_ALREADY_CLOSED");
            }

            const previousStatus = report.status;
            const previousAdminNotes = report.adminNotes;
            const previousAssignedTo = report.assignedTo;
            const previousResolvedBy = report.resolvedBy;
            const previousResolvedAt = report.resolvedAt;

            report.status = normalizedStatus;

            if (normalizedNotes !== undefined) {
                report.adminNotes = normalizedNotes;
            }

            if (normalizedStatus === "UNDER_REVIEW") {
                report.assignedTo = req.user._id;
            }

            if (
                normalizedStatus === "RESOLVED" ||
                normalizedStatus === "DISMISSED"
            ) {
                report.resolvedBy = req.user._id;
                report.resolvedAt = new Date();
                report.assignedTo = req.user._id;
            }

            const statusChanged = previousStatus !== report.status;
            const notesChanged = previousAdminNotes !== report.adminNotes;

            const assignmentChanged =
                String(previousAssignedTo || "") !==
                String(report.assignedTo || "");

            const resolutionChanged =
                String(previousResolvedBy || "") !==
                String(report.resolvedBy || "") ||
                String(previousResolvedAt || "") !==
                String(report.resolvedAt || "");

            if (
                !statusChanged &&
                !notesChanged &&
                !assignmentChanged &&
                !resolutionChanged
            ) {
                updatedReport = report;
                return;
            }

            await report.save({ session: mongoSession });

            updatedReport = report;

            await AuditLog.create(
                [
                    {
                        actor: req.user._id,
                        action: "REPORT_STATUS_UPDATED",
                        entityType: "REPORT",
                        entityId: report._id,
                        details: {
                            previousStatus,
                            newStatus: report.status,
                            previousAdminNotes,
                            newAdminNotes: report.adminNotes,
                            previousAssignedTo,
                            newAssignedTo: report.assignedTo,
                            previousResolvedBy,
                            newResolvedBy: report.resolvedBy,
                            previousResolvedAt,
                            newResolvedAt: report.resolvedAt
                        },
                        reason: normalizedNotes || "",
                        ip: req.ip || "",
                        userAgent: req.get("user-agent") || ""
                    }
                ],
                {
                    session: mongoSession
                }
            );
        });

        return res.status(200).json({
            message: `Report ${normalizedStatus.toLowerCase().replace("_", " ")} successfully`,
            report: updatedReport
        });

    } catch (error) {
        console.error("Admin update report status error:", error);

        if (error.message === "REPORT_NOT_FOUND") {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        if (error.message === "REPORT_ALREADY_CLOSED") {
            return res.status(409).json({
                message: "This report has already been closed"
            });
        }

        return res.status(500).json({
            message: "Failed to update report status"
        });

    } finally {
        if (mongoSession) {
            await mongoSession.endSession();
        }
    }
};

// Get report management statistics
export const getReportStatistics = async (req, res) => {
    try {
        const [
            totalReports,
            statusStatistics,
            priorityStatistics,
            targetStatistics,
            monthlyReports
        ] = await Promise.all([
            Report.countDocuments(),

            Report.aggregate([
                {
                    $group: {
                        _id: "$status",
                        count: { $sum: 1 }
                    }
                }
            ]),

            Report.aggregate([
                {
                    $group: {
                        _id: "$priority",
                        count: { $sum: 1 }
                    }
                }
            ]),

            Report.aggregate([
                {
                    $group: {
                        _id: "$targetType",
                        count: { $sum: 1 }
                    }
                }
            ]),

            Report.aggregate([
                {
                    $match: {
                        createdAt: {
                            $gte: new Date(
                                Date.UTC(
                                    new Date().getUTCFullYear(),
                                    new Date().getUTCMonth(),
                                    1
                                )
                            )
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        pending: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "PENDING"] },
                                    1,
                                    0
                                ]
                            }
                        },
                        resolved: {
                            $sum: {
                                $cond: [
                                    { $eq: ["$status", "RESOLVED"] },
                                    1,
                                    0
                                ]
                            }
                        }
                    }
                }
            ])
        ]);

        const monthlyStats = monthlyReports[0] || {
            total: 0,
            pending: 0,
            resolved: 0
        };

        const getCount = (statistics, key) => {
            return statistics.find(
                (item) => item._id === key
            )?.count || 0;
        };

        return res.status(200).json({
            message: "Report statistics fetched successfully",

            overview: {
                totalReports,
                pending: getCount(statusStatistics, "PENDING"),
                underReview: getCount(statusStatistics, "UNDER_REVIEW"),
                resolved: getCount(statusStatistics, "RESOLVED"),
                dismissed: getCount(statusStatistics, "DISMISSED"),
                highPriority: getCount(priorityStatistics, "HIGH")
            },

            statusDistribution: statusStatistics.map((item) => ({
                status: item._id,
                count: item.count
            })),

            priorityDistribution: priorityStatistics.map((item) => ({
                priority: item._id,
                count: item.count
            })),

            targetDistribution: targetStatistics.map((item) => ({
                targetType: item._id,
                count: item.count
            })),

            monthlyAnalytics: {
                totalReports: monthlyStats.total,
                pendingReports: monthlyStats.pending,
                resolvedReports: monthlyStats.resolved
            }
        });

    } catch (error) {
        console.error("Admin report statistics error:", error);

        return res.status(500).json({
            message: "Failed to fetch report statistics"
        });
    }
};
