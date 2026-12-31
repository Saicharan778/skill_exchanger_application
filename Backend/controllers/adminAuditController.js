
import mongoose from "mongoose";

import AuditLog from "../models/AuditLog.js";
import User from "../models/User.js";

const AUDIT_ACTIONS = [
    "USER_STATUS_UPDATED",
    "SKILL_CREATED",
    "SKILL_UPDATED",
    "SKILL_STATUS_UPDATED",
    "REVIEW_HIDDEN",
    "REVIEW_RESTORED",
    "REPORT_ASSIGNED",
    "REPORT_PRIORITY_UPDATED",
    "REPORT_STATUS_UPDATED",
    "SESSION_INTERVENTION"
];

const ENTITY_TYPES = [
    "USER",
    "SKILL",
    "EXCHANGE_REQUEST",
    "SESSION",
    "REVIEW",
    "REPORT"
];

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get administrative audit logs with pagination, search and filters
export const getAllAuditLogs = async (req, res) => {
    try {
        const page = Math.max(
            1,
            Number.parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(
                1,
                Number.parseInt(req.query.limit, 10) || 20
            )
        );

        const {
            search,
            action,
            entityType,
            actorId,
            startDate,
            endDate
        } = req.query;

        const filter = {};

        // Action filter
        if (action) {
            const normalizedAction = action.toUpperCase();

            if (!AUDIT_ACTIONS.includes(normalizedAction)) {
                return res.status(400).json({
                    message: "Invalid audit action"
                });
            }

            filter.action = normalizedAction;
        }

        // Entity type filter
        if (entityType) {
            const normalizedEntityType = entityType.toUpperCase();

            if (!ENTITY_TYPES.includes(normalizedEntityType)) {
                return res.status(400).json({
                    message: "Invalid entity type"
                });
            }

            filter.entityType = normalizedEntityType;
        }

        // Administrator filter
        if (actorId) {
            if (!mongoose.isValidObjectId(actorId)) {
                return res.status(400).json({
                    message: "Invalid administrator ID"
                });
            }

            filter.actor = actorId;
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

        // Search administrator, entity ID and audit reason
        if (search && search.trim()) {
            const searchValue = search.trim();

            const searchRegex = new RegExp(
                escapeRegex(searchValue),
                "i"
            );

            const matchingUsers = await User.find({
                $or: [
                    { username: searchRegex },
                    { fullName: searchRegex },
                    { email: searchRegex }
                ]
            }).distinct("_id");

            const searchConditions = [
                { actor: { $in: matchingUsers } },
                { reason: searchRegex }
            ];

            if (mongoose.isValidObjectId(searchValue)) {
                searchConditions.push({
                    entityId: searchValue
                });
            }

            filter.$or = searchConditions;
        }

        const [auditLogs, totalLogs] = await Promise.all([
            AuditLog.find(filter)
                .populate(
                    "actor",
                    "username fullName email profileImage role"
                )
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            AuditLog.countDocuments(filter)
        ]);

        return res.status(200).json({
            message: "Audit logs fetched successfully",

            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalLogs / limit),
                totalLogs,
                limit
            },

            auditLogs
        });

    } catch (error) {
        console.error("Admin get audit logs error:", error);

        return res.status(500).json({
            message: "Failed to fetch audit logs"
        });
    }
};
