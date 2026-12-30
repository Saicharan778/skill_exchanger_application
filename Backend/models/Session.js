
import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
    {
        exchangeRequest: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "ExchangeRequest",
            required: true
        },

        teacher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        learner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        skill: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Skill",
            required: true
        },

        scheduledAt: {
            type: Date,
            required: true
        },

        duration: {
            type: Number,
            required: true,
            min: 15,
            max: 240
        },

        meetingLink: {
            type: String,
            trim: true,
            default: ""
        },

        notes: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        status: {
            type: String,
            enum: ["SCHEDULED", "COMPLETED", "CANCELLED"],
            default: "SCHEDULED"
        },

        cancellationReason: {
            type: String,
            trim: true,
            maxlength: 300,
            default: ""
        },

        reminderSentAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

sessionSchema.index({ teacher: 1, scheduledAt: 1 });
sessionSchema.index({ learner: 1, scheduledAt: 1 });
sessionSchema.index({ exchangeRequest: 1 });

const Session = mongoose.model("Session", sessionSchema);

export default Session;
