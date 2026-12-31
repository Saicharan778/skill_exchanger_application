
import mongoose from "mongoose";

import Review from "../models/Review.js";
import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";

const MODERATION_STATUSES = ["VISIBLE", "HIDDEN"];

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get all reviews with pagination, search and filters
export const getAllReviews = async (req, res) => {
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
            rating,
            moderationStatus,
            startDate,
            endDate
        } = req.query;

        const filter = {};

        if (rating !== undefined) {
            const numericRating = Number(rating);

            if (
                !Number.isInteger(numericRating) ||
                numericRating < 1 ||
                numericRating > 5
            ) {
                return res.status(400).json({
                    message: "Rating must be between 1 and 5"
                });
            }

            filter.rating = numericRating;
        }

        if (moderationStatus) {
            const normalizedStatus = moderationStatus.toUpperCase();

            if (!MODERATION_STATUSES.includes(normalizedStatus)) {
                return res.status(400).json({
                    message: "Invalid moderation status"
                });
            }

            filter.moderationStatus = normalizedStatus;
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

            filter.$or = [
                { comment: searchRegex },
                { reviewer: { $in: matchingUsers } },
                { reviewee: { $in: matchingUsers } }
            ];
        }

        const [reviews, totalReviews] = await Promise.all([
            Review.find(filter)
                .populate(
                    "reviewer",
                    "username fullName email profileImage"
                )
                .populate(
                    "reviewee",
                    "username fullName email profileImage"
                )
                .populate(
                    "session",
                    "scheduledAt duration status"
                )
                .populate(
                    "moderatedBy",
                    "username fullName"
                )
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Review.countDocuments(filter)
        ]);

        return res.status(200).json({
            message: "Reviews fetched successfully",

            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalReviews / limit),
                totalReviews,
                limit
            },

            reviews
        });

    } catch (error) {
        console.error("Admin get all reviews error:", error);

        return res.status(500).json({
            message: "Failed to fetch reviews"
        });
    }
};

// Get individual review details
export const getReviewDetails = async (req, res) => {
    try {
        const { reviewId } = req.params;

        if (!mongoose.isValidObjectId(reviewId)) {
            return res.status(400).json({
                message: "Invalid review ID"
            });
        }

        const review = await Review.findById(reviewId)
            .populate(
                "reviewer",
                "username fullName email profileImage bio isActive"
            )
            .populate(
                "reviewee",
                "username fullName email profileImage bio isActive"
            )
            .populate(
                "session",
                "scheduledAt duration status cancellationReason"
            )
            .populate(
                "moderatedBy",
                "username fullName"
            )
            .lean();

        if (!review) {
            return res.status(404).json({
                message: "Review not found"
            });
        }

        return res.status(200).json({
            message: "Review details fetched successfully",
            review
        });

    } catch (error) {
        console.error("Admin get review details error:", error);

        return res.status(500).json({
            message: "Failed to fetch review details"
        });
    }
};

// Hide an inappropriate review
export const hideReview = async (req, res) => {
    let mongoSession;

    try {
        const { reviewId } = req.params;
        const { moderationReason } = req.body;

        if (!mongoose.isValidObjectId(reviewId)) {
            return res.status(400).json({
                message: "Invalid review ID"
            });
        }

        if (
            typeof moderationReason !== "string" ||
            !moderationReason.trim()
        ) {
            return res.status(400).json({
                message: "Moderation reason is required"
            });
        }

        const reason = moderationReason.trim();

        if (reason.length > 500) {
            return res.status(400).json({
                message: "Moderation reason cannot exceed 500 characters"
            });
        }

        mongoSession = await mongoose.startSession();

        let updatedReview;

        await mongoSession.withTransaction(async () => {
            const existingReview = await Review.findOne({
                _id: reviewId,
                moderationStatus: "VISIBLE"
            }).session(mongoSession);

            if (!existingReview) {
                const error = new Error("REVIEW_NOT_FOUND_OR_ALREADY_HIDDEN");
                throw error;
            }

            updatedReview = await Review.findOneAndUpdate(
                {
                    _id: reviewId,
                    moderationStatus: "VISIBLE"
                },
                {
                    $set: {
                        moderationStatus: "HIDDEN",
                        moderationReason: reason,
                        moderatedBy: req.user._id,
                        moderatedAt: new Date()
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session: mongoSession
                }
            );

            if (!updatedReview) {
                const error = new Error("REVIEW_NOT_FOUND_OR_ALREADY_HIDDEN");
                throw error;
            }

            await AuditLog.create(
                [
                    {
                        actor: req.user._id,
                        action: "REVIEW_HIDDEN",
                        entityType: "REVIEW",
                        entityId: existingReview._id,
                        details: {
                            previousStatus: "VISIBLE",
                            newStatus: "HIDDEN",
                            reviewer: existingReview.reviewer,
                            reviewee: existingReview.reviewee,
                            rating: existingReview.rating,
                            moderationReason: reason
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

        return res.status(200).json({
            message: "Review hidden successfully",
            review: updatedReview
        });

    } catch (error) {
        console.error("Admin hide review error:", error);

        if (error.message === "REVIEW_NOT_FOUND_OR_ALREADY_HIDDEN") {
            const existingReview = await Review.findById(req.params.reviewId)
                .select("_id moderationStatus");

            if (!existingReview) {
                return res.status(404).json({
                    message: "Review not found"
                });
            }

            return res.status(409).json({
                message: "Review is already hidden"
            });
        }

        return res.status(500).json({
            message: "Failed to hide review"
        });

    } finally {
        if (mongoSession) {
            await mongoSession.endSession();
        }
    }
};

// Restore a hidden review
export const restoreReview = async (req, res) => {
    let mongoSession;

    try {
        const { reviewId } = req.params;

        if (!mongoose.isValidObjectId(reviewId)) {
            return res.status(400).json({
                message: "Invalid review ID"
            });
        }

        mongoSession = await mongoose.startSession();

        let updatedReview;

        await mongoSession.withTransaction(async () => {
            const existingReview = await Review.findOne({
                _id: reviewId,
                moderationStatus: "HIDDEN"
            }).session(mongoSession);

            if (!existingReview) {
                const error = new Error("REVIEW_NOT_FOUND_OR_ALREADY_VISIBLE");
                throw error;
            }

            const previousModerationReason =
                existingReview.moderationReason;

            updatedReview = await Review.findOneAndUpdate(
                {
                    _id: reviewId,
                    moderationStatus: "HIDDEN"
                },
                {
                    $set: {
                        moderationStatus: "VISIBLE",
                        moderationReason: "",
                        moderatedBy: null,
                        moderatedAt: null
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session: mongoSession
                }
            );

            if (!updatedReview) {
                const error = new Error("REVIEW_NOT_FOUND_OR_ALREADY_VISIBLE");
                throw error;
            }

            await AuditLog.create(
                [
                    {
                        actor: req.user._id,
                        action: "REVIEW_RESTORED",
                        entityType: "REVIEW",
                        entityId: existingReview._id,
                        details: {
                            previousStatus: "HIDDEN",
                            newStatus: "VISIBLE",
                            reviewer: existingReview.reviewer,
                            reviewee: existingReview.reviewee,
                            previousModerationReason
                        },
                        reason: "Review restored by administrator",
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
            message: "Review restored successfully",
            review: updatedReview
        });

    } catch (error) {
        console.error("Admin restore review error:", error);

        if (error.message === "REVIEW_NOT_FOUND_OR_ALREADY_VISIBLE") {
            const existingReview = await Review.findById(req.params.reviewId)
                .select("_id moderationStatus");

            if (!existingReview) {
                return res.status(404).json({
                    message: "Review not found"
                });
            }

            return res.status(409).json({
                message: "Review is already visible"
            });
        }

        return res.status(500).json({
            message: "Failed to restore review"
        });

    } finally {
        if (mongoSession) {
            await mongoSession.endSession();
        }
    }
};

// Get review moderation statistics
export const getReviewStatistics = async (req, res) => {
    try {
        const [
            totalReviews,
            visibleReviews,
            hiddenReviews,
            ratingStatistics,
            monthlyReviews
        ] = await Promise.all([
            Review.countDocuments(),

            Review.countDocuments({
                moderationStatus: "VISIBLE"
            }),

            Review.countDocuments({
                moderationStatus: "HIDDEN"
            }),

            Review.aggregate([
                {
                    $match: {
                        moderationStatus: "VISIBLE"
                    }
                },
                {
                    $group: {
                        _id: "$rating",
                        count: { $sum: 1 }
                    }
                },
                {
                    $sort: { _id: -1 }
                }
            ]),

            Review.aggregate([
                {
                    $match: {
                        moderationStatus: "VISIBLE",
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
                        averageRating: { $avg: "$rating" }
                    }
                }
            ])
        ]);

        const monthlyStats = monthlyReviews[0] || {
            total: 0,
            averageRating: 0
        };

        return res.status(200).json({
            message: "Review statistics fetched successfully",

            overview: {
                totalReviews,
                visibleReviews,
                hiddenReviews
            },

            ratingDistribution: ratingStatistics.map((item) => ({
                rating: item._id,
                count: item.count
            })),

            monthlyAnalytics: {
                totalReviews: monthlyStats.total,
                averageRating: Number(
                    monthlyStats.averageRating.toFixed(2)
                )
            }
        });

    } catch (error) {
        console.error("Admin review statistics error:", error);

        return res.status(500).json({
            message: "Failed to fetch review statistics"
        });
    }
};
