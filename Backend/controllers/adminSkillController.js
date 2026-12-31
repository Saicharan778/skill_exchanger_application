
import mongoose from "mongoose";

import Skill from "../models/Skill.js";
import AuditLog from "../models/AuditLog.js";

// Get all platform skills
export const getAllSkills = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
        );

        const { search, status } = req.query;

        const filter = {};

        if (status === "active") {
            filter.isActive = true;
        } else if (status === "inactive") {
            filter.isActive = false;
        } else if (status && status !== "all") {
            return res.status(400).json({
                message: "Invalid status filter"
            });
        }

        if (search && search.trim()) {
            const escapedSearch = search.trim().replace(
                /[.*+?^${}()|[\]\\]/g,
                "\\$&"
            );

            const searchRegex = new RegExp(escapedSearch, "i");

            filter.$or = [
                { name: searchRegex },
                { category: searchRegex }
            ];
        }

        const [skills, totalSkills] = await Promise.all([
            Skill.find(filter)
                .populate("createdBy", "username fullName")
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Skill.countDocuments(filter)
        ]);

        res.status(200).json({
            message: "Skills fetched successfully",

            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalSkills / limit),
                totalSkills,
                limit
            },

            skills
        });

    } catch (error) {
        console.error("Get all skills error:", error);

        res.status(500).json({
            message: "Failed to fetch skills"
        });
    }
};

// Create a new platform skill
export const createSkill = async (req, res) => {
    const mongoSession = await mongoose.startSession();

    try {
        const { name, category, description } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Skill name is required"
            });
        }

        const cleanName = name.trim().toLowerCase();

        if (cleanName.length < 2 || cleanName.length > 50) {
            return res.status(400).json({
                message: "Skill name must be between 2 and 50 characters"
            });
        }

        if (
            category !== undefined &&
            (typeof category !== "string" || category.trim().length > 50)
        ) {
            return res.status(400).json({
                message: "Category must not exceed 50 characters"
            });
        }

        if (
            description !== undefined &&
            (typeof description !== "string" || description.trim().length > 300)
        ) {
            return res.status(400).json({
                message: "Description must not exceed 300 characters"
            });
        }

        let skill;

        await mongoSession.withTransaction(async () => {
            const existingSkill = await Skill.findOne({
                name: cleanName
            }).session(mongoSession);

            if (existingSkill) {
                const error = new Error("SKILL_ALREADY_EXISTS");
                throw error;
            }

            const createdSkills = await Skill.create(
                [{
                    name: cleanName,
                    category: category?.trim() || "Other",
                    description: description?.trim() || "",
                    createdBy: req.user._id
                }],
                {
                    session: mongoSession
                }
            );

            skill = createdSkills[0];

            await AuditLog.create(
                [{
                    actor: req.user._id,
                    action: "SKILL_CREATED",
                    entityType: "SKILL",
                    entityId: skill._id,
                    details: {
                        name: skill.name,
                        category: skill.category,
                        description: skill.description
                    },
                    ip: req.ip || "",
                    userAgent: req.get("user-agent") || ""
                }],
                {
                    session: mongoSession
                }
            );
        });

        res.status(201).json({
            message: "Skill created successfully",
            skill
        });

    } catch (error) {
        console.error("Create skill error:", error);

        if (
            error.message === "SKILL_ALREADY_EXISTS" ||
            error.code === 11000
        ) {
            return res.status(409).json({
                message: "A skill with this name already exists"
            });
        }

        res.status(500).json({
            message: "Failed to create skill"
        });

    } finally {
        await mongoSession.endSession();
    }
};

// Update platform skill information
export const updateSkill = async (req, res) => {
    const mongoSession = await mongoose.startSession();

    try {
        const { skillId } = req.params;
        const { name, category, description } = req.body;

        if (!mongoose.isValidObjectId(skillId)) {
            return res.status(400).json({
                message: "Invalid skill ID"
            });
        }

        const updates = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Skill name cannot be empty"
                });
            }

            const cleanName = name.trim().toLowerCase();

            if (cleanName.length < 2 || cleanName.length > 50) {
                return res.status(400).json({
                    message: "Skill name must be between 2 and 50 characters"
                });
            }

            updates.name = cleanName;
        }

        if (category !== undefined) {
            if (
                typeof category !== "string" ||
                category.trim().length > 50
            ) {
                return res.status(400).json({
                    message: "Category must not exceed 50 characters"
                });
            }

            updates.category = category.trim() || "Other";
        }

        if (description !== undefined) {
            if (
                typeof description !== "string" ||
                description.trim().length > 300
            ) {
                return res.status(400).json({
                    message: "Description must not exceed 300 characters"
                });
            }

            updates.description = description.trim();
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "At least one field is required for update"
            });
        }

        let skill;

        await mongoSession.withTransaction(async () => {
            const existingSkill = await Skill.findById(skillId)
                .session(mongoSession);

            if (!existingSkill) {
                const error = new Error("SKILL_NOT_FOUND");
                throw error;
            }

            const previousValues = {};

            for (const field of Object.keys(updates)) {
                previousValues[field] = existingSkill[field];
            }

            skill = await Skill.findByIdAndUpdate(
                skillId,
                {
                    $set: updates
                },
                {
                    new: true,
                    runValidators: true,
                    session: mongoSession
                }
            );

            if (!skill) {
                const error = new Error("SKILL_NOT_FOUND");
                throw error;
            }

            const changedFields = {};

            for (const field of Object.keys(updates)) {
                if (previousValues[field] !== skill[field]) {
                    changedFields[field] = {
                        previous: previousValues[field],
                        updated: skill[field]
                    };
                }
            }

            if (Object.keys(changedFields).length > 0) {
                await AuditLog.create(
                    [{
                        actor: req.user._id,
                        action: "SKILL_UPDATED",
                        entityType: "SKILL",
                        entityId: skill._id,
                        details: {
                            changes: changedFields
                        },
                        ip: req.ip || "",
                        userAgent: req.get("user-agent") || ""
                    }],
                    {
                        session: mongoSession
                    }
                );
            }
        });

        res.status(200).json({
            message: "Skill updated successfully",
            skill
        });

    } catch (error) {
        console.error("Update skill error:", error);

        if (error.message === "SKILL_NOT_FOUND") {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        if (error.code === 11000) {
            return res.status(409).json({
                message: "A skill with this name already exists"
            });
        }

        res.status(500).json({
            message: "Failed to update skill"
        });

    } finally {
        await mongoSession.endSession();
    }
};

// Activate or deactivate a platform skill
export const updateSkillStatus = async (req, res) => {
    const mongoSession = await mongoose.startSession();

    try {
        const { skillId } = req.params;
        const { isActive } = req.body;

        if (!mongoose.isValidObjectId(skillId)) {
            return res.status(400).json({
                message: "Invalid skill ID"
            });
        }

        if (typeof isActive !== "boolean") {
            return res.status(400).json({
                message: "isActive must be a boolean value"
            });
        }

        let skill;

        await mongoSession.withTransaction(async () => {
            const existingSkill = await Skill.findById(skillId)
                .session(mongoSession);

            if (!existingSkill) {
                const error = new Error("SKILL_NOT_FOUND");
                throw error;
            }

            const previousStatus = existingSkill.isActive;

            skill = await Skill.findByIdAndUpdate(
                skillId,
                {
                    $set: {
                        isActive
                    }
                },
                {
                    new: true,
                    runValidators: true,
                    session: mongoSession
                }
            );

            if (!skill) {
                const error = new Error("SKILL_NOT_FOUND");
                throw error;
            }

            if (previousStatus !== isActive) {
                await AuditLog.create(
                    [{
                        actor: req.user._id,
                        action: "SKILL_STATUS_UPDATED",
                        entityType: "SKILL",
                        entityId: skill._id,
                        details: {
                            previousStatus,
                            newStatus: isActive,
                            skillName: skill.name
                        },
                        ip: req.ip || "",
                        userAgent: req.get("user-agent") || ""
                    }],
                    {
                        session: mongoSession
                    }
                );
            }
        });

        res.status(200).json({
            message: isActive
                ? "Skill activated successfully"
                : "Skill deactivated successfully",

            skill
        });

    } catch (error) {
        console.error("Update skill status error:", error);

        if (error.message === "SKILL_NOT_FOUND") {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        res.status(500).json({
            message: "Failed to update skill status"
        });

    } finally {
        await mongoSession.endSession();
    }
};
