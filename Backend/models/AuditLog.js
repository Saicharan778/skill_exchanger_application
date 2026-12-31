
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        actor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        action: {
            type: String,
            enum: [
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
            ],
            required: true
        },

        entityType: {
            type: String,
            enum: [
                "USER",
                "SKILL",
                "EXCHANGE_REQUEST",
                "SESSION",
                "REVIEW",
                "REPORT"
            ],
            required: true
        },

        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true
        },

        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {}
        },

        reason: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        ip: {
            type: String,
            default: ""
        },

        userAgent: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

auditLogSchema.index({ actor: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);

export default AuditLog;
