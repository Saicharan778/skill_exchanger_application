
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
    {
        session: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            required: true
        },

        reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        reviewee: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },

        comment: {
            type: String,
            trim: true,
            required: true,
            minlength: 5,
            maxlength: 1000
        },

        // Review moderation
        moderationStatus: {
            type: String,
            enum: ["VISIBLE", "HIDDEN"],
            default: "VISIBLE"
        },

        moderationReason: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        moderatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        moderatedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate reviews for the same session and reviewer
reviewSchema.index(
    { session: 1, reviewer: 1 },
    { unique: true }
);

// Efficient user review retrieval
reviewSchema.index({ reviewee: 1, createdAt: -1 });

// Efficient admin moderation filtering
reviewSchema.index({ moderationStatus: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
