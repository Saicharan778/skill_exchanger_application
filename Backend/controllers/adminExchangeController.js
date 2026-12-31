
import mongoose from "mongoose";

import ExchangeRequest from "../models/ExchangeRequest.js";
import User from "../models/User.js";
import Skill from "../models/Skill.js";

// Get all exchange requests
export const getAllExchangeRequests = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
        );

        const { search, status, startDate, endDate } = req.query;

        const filter = {};

        const allowedStatuses = [
            "PENDING",
            "ACCEPTED",
            "REJECTED",
            "CANCELLED"
        ];

        if (status) {
            const normalizedStatus = status.toUpperCase();

            if (!allowedStatuses.includes(normalizedStatus)) {
                return res.status(400).json({
                    message: "Invalid exchange request status"
                });
            }

            filter.status = normalizedStatus;
        }

        if (startDate || endDate) {
            filter.createdAt = {};

            if (startDate) {
                const start = new Date(startDate);

                if (Number.isNaN(start.getTime())) {
                    return res.status(400).json({
                        message: "Invalid start date"
                    });
                }

                start.setHours(0, 0, 0, 0);
                filter.createdAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (Number.isNaN(end.getTime())) {
                    return res.status(400).json({
                        message: "Invalid end date"
                    });
                }

                end.setHours(23, 59, 59, 999);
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

        if (search && search.trim()) {
            const searchText = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const searchRegex = new RegExp(searchText, "i");

            const [matchingUsers, matchingSkills] = await Promise.all([
                User.find({
                    $or: [
                        { username: searchRegex },
                        { fullName: searchRegex },
                        { email: searchRegex }
                    ]
                }).distinct("_id"),

                Skill.find({
                    name: searchRegex
                }).distinct("_id")
            ]);

            filter.$or = [
                { message: searchRegex },
                { sender: { $in: matchingUsers } },
                { receiver: { $in: matchingUsers } },
                { skillToTeach: { $in: matchingSkills } },
                { skillToLearn: { $in: matchingSkills } }
            ];
        }

        const [requests, totalRequests] = await Promise.all([
            ExchangeRequest.find(filter)
                .populate("sender", "username fullName email profileImage isActive")
                .populate("receiver", "username fullName email profileImage isActive")
                .populate("skillToTeach", "name category")
                .populate("skillToLearn", "name category")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            ExchangeRequest.countDocuments(filter)
        ]);

        res.status(200).json({
            message: "Exchange requests fetched successfully",

            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalRequests / limit),
                totalRequests,
                limit
            },

            requests
        });

    } catch (error) {
        console.error("Get all exchange requests error:", error);

        res.status(500).json({
            message: "Failed to fetch exchange requests"
        });
    }
};

// Get individual exchange request details
export const getExchangeRequestDetails = async (req, res) => {
    try {
        const { requestId } = req.params;

        if (!mongoose.isValidObjectId(requestId)) {
            return res.status(400).json({
                message: "Invalid exchange request ID"
            });
        }

        const request = await ExchangeRequest.findById(requestId)
            .populate(
                "sender",
                "username fullName email profileImage bio location isActive"
            )
            .populate(
                "receiver",
                "username fullName email profileImage bio location isActive"
            )
            .populate("skillToTeach", "name category description isActive")
            .populate("skillToLearn", "name category description isActive")
            .lean();

        if (!request) {
            return res.status(404).json({
                message: "Exchange request not found"
            });
        }

        res.status(200).json({
            message: "Exchange request details fetched successfully",
            request
        });

    } catch (error) {
        console.error("Get exchange request details error:", error);

        res.status(500).json({
            message: "Failed to fetch exchange request details"
        });
    }
};
