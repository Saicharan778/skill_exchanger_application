
import mongoose from "mongoose";

import User from "../models/User.js";
import Review from "../models/Review.js";
import Session from "../models/Session.js";
import Report from "../models/Report.js";

import createNotification from "../utils/createNotification.js";

// Submit a report
export const createReport = async (req, res) => {
    try {
        const reporterId = req.user._id;

        const {
            targetType,
            targetId,
            category,
            description
        } = req.body;

        // Validate required fields
        if (!targetType || !targetId || !category || !description) {
            return res.status(400).json({
                message: "Target type, target ID, category and description are required"
            });
        }

        // Validate target type
        const allowedTargetTypes = ["USER", "REVIEW", "SESSION"];

        if (!allowedTargetTypes.includes(targetType)) {
            return res.status(400).json({
                message: "Invalid report target type"
            });
        }

        // Validate target ID
        if (!mongoose.isValidObjectId(targetId)) {
            return res.status(400).json({
                message: "Invalid target ID"
            });
        }

        // Validate report category
        const allowedCategories = [
            "HARASSMENT",
            "ABUSIVE_BEHAVIOUR",
            "SPAM",
            "FAKE_PROFILE",
            "INAPPROPRIATE_CONTENT",
            "FRAUD",
            "SESSION_MISCONDUCT",
            "OTHER"
        ];

        if (!allowedCategories.includes(category)) {
            return res.status(400).json({
                message: "Invalid report category"
            });
        }

        // Validate description
        if (
            typeof description !== "string" ||
            description.trim().length < 10 ||
            description.trim().length > 2000
        ) {
            return res.status(400).json({
                message: "Description must contain between 10 and 2000 characters"
            });
        }

        // Verify reporter account
        const reporter = await User.findOne({
            _id: reporterId,
            role: "USER",
            isActive: true
        }).select("_id");

        if (!reporter) {
            return res.status(403).json({
                message: "Only active user accounts can submit reports"
            });
        }

        let targetModel;
        let targetExists = false;

        // Validate reported user
        if (targetType === "USER") {
            targetModel = "User";

            if (reporterId.toString() === targetId.toString()) {
                return res.status(400).json({
                    message: "You cannot report your own account"
                });
            }

            targetExists = await User.exists({
                _id: targetId,
                role: "USER"
            });
        }

        // Validate reported review
        if (targetType === "REVIEW") {
            targetModel = "Review";

            targetExists = await Review.exists({
                _id: targetId,
                moderationStatus: "VISIBLE"
            });
        }

        // Validate reported session
        if (targetType === "SESSION") {
            targetModel = "Session";

            targetExists = await Session.exists({
                _id: targetId,
                $or: [
                    { teacher: reporterId },
                    { learner: reporterId }
                ]
            });
        }

        if (!targetExists) {
            return res.status(404).json({
                message: "Reported target not found or you are not authorized to report it"
            });
        }

        // Prevent duplicate active reports
        const existingReport = await Report.findOne({
            reporter: reporterId,
            targetType,
            targetId,
            status: {
                $in: ["PENDING", "UNDER_REVIEW"]
            }
        }).select("_id");

        if (existingReport) {
            return res.status(409).json({
                message: "You already have an active report for this target"
            });
        }

        // Create report
        const report = await Report.create({
            reporter: reporterId,
            targetType,
            targetId,
            targetModel,
            category,
            description: description.trim()
        });

        // Notify administrator
        const admin = await User.findOne({
            role: "ADMIN",
            isActive: true
        }).select("_id");

        if (admin) {
            await createNotification({
                recipient: admin._id,
                sender: reporterId,
                type: "REPORT_SUBMITTED",
                title: "New report submitted",
                message: `A user submitted a ${targetType.toLowerCase()} report`,
                relatedId: report._id
            });
        }

        res.status(201).json({
            message: "Report submitted successfully. Our administrator will review it.",
            report: {
                _id: report._id,
                targetType: report.targetType,
                category: report.category,
                description: report.description,
                priority: report.priority,
                status: report.status,
                createdAt: report.createdAt
            }
        });

    } catch (error) {
        console.error("Create report error:", error);

        res.status(500).json({
            message: "Failed to submit report"
        });
    }
};

