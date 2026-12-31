
import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
    {
        // User who submitted the report
        reporter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Type of reported entity
        targetType: {
            type: String,
            enum: ["USER", "REVIEW", "SESSION"],
            required: true
        },

        // Reference to the reported entity
        targetId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            refPath: "targetModel"
        },

        // Dynamic model reference
        targetModel: {
            type: String,
            enum: ["User", "Review", "Session"],
            required: true
        },

        // Report category
        category: {
            type: String,
            enum: [
                "HARASSMENT",
                "ABUSIVE_BEHAVIOUR",
                "SPAM",
                "FAKE_PROFILE",
                "INAPPROPRIATE_CONTENT",
                "FRAUD",
                "SESSION_MISCONDUCT",
                "OTHER"
            ],
            required: true
        },

        // Detailed explanation
        description: {
            type: String,
            trim: true,
            required: true,
            minlength: 10,
            maxlength: 2000
        },

        // Report priority
        priority: {
            type: String,
            enum: ["LOW", "MEDIUM", "HIGH"],
            default: "MEDIUM"
        },

        // Investigation status
        status: {
            type: String,
            enum: [
                "PENDING",
                "UNDER_REVIEW",
                "RESOLVED",
                "DISMISSED"
            ],
            default: "PENDING"
        },

        // Admin investigation information
        adminNotes: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },

        assignedTo: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        resolvedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        resolvedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Efficient report filtering
reportSchema.index({ status: 1, createdAt: -1 });

reportSchema.index({ priority: 1, status: 1 });

reportSchema.index({ reporter: 1, createdAt: -1 });

reportSchema.index({ targetType: 1, targetId: 1 });

reportSchema.index({ assignedTo: 1, status: 1 });

const Report = mongoose.model("Report", reportSchema);

export default Report;
