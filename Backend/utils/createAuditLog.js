
import AuditLog from "../models/AuditLog.js";

const createAuditLog = async ({
    actor,
    action,
    entityType,
    entityId,
    details = {},
    reason = "",
    req
}) => {
    try {
        if (!actor || !action || !entityType || !entityId) {
            throw new Error("Required audit log information is missing");
        }

        const auditLog = await AuditLog.create({
            actor,
            action,
            entityType,
            entityId,
            details,
            reason,
            ip: req?.ip || "",
            userAgent: req?.get("user-agent") || ""
        });

        return auditLog;
    } catch (error) {
        console.error("Audit log creation failed:", error.message);
        throw error;
    }
};

export default createAuditLog;
