
import mongoose from "mongoose";

import User from "../models/User.js";
import Session from "../models/Session.js";
import Review from "../models/Review.js";
import createNotification from "../utils/createNotification.js";

// Submit a review
export const createReview = async (req, res) => {
    try {
        const { sessionId, rating, comment } = req.body;

        if (!sessionId || rating === undefined || !comment) {
            return res.status(400).json({
                message: "Session ID, rating and comment are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                message: "Invalid session ID"
            });
        }

        const numericRating = Number(rating);

        if (
            !Number.isInteger(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5"
            });
        }

        if (typeof comment !== "string" || comment.trim().length < 5) {
            return res.status(400).json({
                message: "Review must contain at least 5 characters"
            });
        }

        if (comment.trim().length > 1000) {
            return res.status(400).json({
                message: "Review cannot exceed 1000 characters"
            });
        }

        const session = await Session.findOne({
            _id: sessionId,
            status: "COMPLETED",
            $or: [
                { teacher: req.user._id },
                { learner: req.user._id }
            ]
        });

        if (!session) {
            return res.status(404).json({
                message: "Completed session not found"
            });
        }

        const reviewee =
            session.teacher.toString() === req.user._id.toString()
                ? session.learner
                : session.teacher;

        const existingReview = await Review.findOne({
            session: session._id,
            reviewer: req.user._id
        });

        if (existingReview) {
            return res.status(409).json({
                message: "You have already reviewed this session"
            });
        }

        const review = await Review.create({
            session: session._id,
            reviewer: req.user._id,
            reviewee,
            rating: numericRating,
            comment: comment.trim()
        });

        await createNotification({
            recipient: reviewee,
            sender: req.user._id,
            type: "NEW_REVIEW",
            title: "New Review Received",
            message: `${req.user.username} submitted a ${numericRating}-star review for you.`,
            relatedId: review._id
        });

        return res.status(201).json({
            message: "Review submitted successfully",
            review
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this session"
            });
        }

        return res.status(500).json({
            message: "Failed to submit review",
            error: error.message
        });
    }
};

// Get visible reviews received by a user
export const getUserReviews = async (req, res) => {
    try {
        const { username } = req.params;

        const user = await User.findOne({ username })
            .select("_id username fullName profileImage");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(
            50,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        const reviewFilter = {
            reviewee: user._id,
            moderationStatus: "VISIBLE"
        };

        const [reviews, total, ratingStats] = await Promise.all([
            Review.find(reviewFilter)
                .populate(
                    "reviewer",
                    "username fullName profileImage"
                )
                .populate(
                    "session",
                    "scheduledAt skill"
                )
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Review.countDocuments(reviewFilter),

            Review.aggregate([
                {
                    $match: reviewFilter
                },
                {
                    $group: {
                        _id: null,
                        averageRating: {
                            $avg: "$rating"
                        },
                        totalReviews: {
                            $sum: 1
                        }
                    }
                }
            ])
        ]);

        const stats = ratingStats[0] || {
            averageRating: 0,
            totalReviews: 0
        };

        return res.status(200).json({
            user,
            averageRating: Number(
                stats.averageRating.toFixed(1)
            ),
            totalReviews: stats.totalReviews,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            reviews
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch reviews",
            error: error.message
        });
    }
};
