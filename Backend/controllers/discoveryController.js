import mongoose from "mongoose";

import User from "../models/User.js";
import Skill from "../models/Skill.js";

// Escape special characters in search input
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Find teachers or learners by skill
const findUsersBySkill = async (req, res, skillField) => {
    try {
        const { skill, location } = req.query;

        if (!skill || !skill.trim()) {
            return res.status(400).json({
                message: "Skill name is required"
            });
        }

        const skillName = skill.trim().toLowerCase();

        const skillData = await Skill.findOne({
            name: skillName,
            isActive: true
        });

        if (!skillData) {
            return res.status(404).json({
                message: "Skill not found"
            });
        }

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const query = {
            _id: { $ne: req.user._id },
            role: "USER",
            [skillField]: skillData._id
        };

        if (location && location.trim()) {
            query.location = {
                $regex: escapeRegex(location.trim()),
                $options: "i"
            };
        }

        const [users, total] = await Promise.all([
            User.find(query)
                .select("username fullName profileImage bio location skillsToTeach skillsToLearn")
                .populate("skillsToTeach", "name category")
                .populate("skillsToLearn", "name category")
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 }),

            User.countDocuments(query)
        ]);

        return res.status(200).json({
            message: "Users found successfully",
            skill: skillData.name,
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            users
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to find users",
            error: error.message
        });
    }
};

// Find users who can teach a skill
export const findTeachers = async (req, res) => {
    return findUsersBySkill(req, res, "skillsToTeach");
};

// Find users who want to learn a skill
export const findLearners = async (req, res) => {
    return findUsersBySkill(req, res, "skillsToLearn");
};

// Find users with mutual skill exchange opportunities
export const getMutualMatches = async (req, res) => {
    try {
        const currentUser = await User.findById(req.user._id)
            .select("skillsToTeach skillsToLearn");

        if (!currentUser) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (
            currentUser.skillsToTeach.length === 0 ||
            currentUser.skillsToLearn.length === 0
        ) {
            return res.status(200).json({
                message: "Add skills to teach and learn to find mutual matches",
                total: 0,
                matches: []
            });
        }

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const query = {
            _id: { $ne: req.user._id },
            role: "USER",
            skillsToTeach: { $in: currentUser.skillsToLearn },
            skillsToLearn: { $in: currentUser.skillsToTeach }
        };

        const [matches, total] = await Promise.all([
            User.find(query)
                .select("username fullName profileImage bio location skillsToTeach skillsToLearn")
                .populate("skillsToTeach", "name category")
                .populate("skillsToLearn", "name category")
                .skip(skip)
                .limit(limit)
                .sort({ createdAt: -1 }),

            User.countDocuments(query)
        ]);

        return res.status(200).json({
            message: "Mutual matches found successfully",
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            matches
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to find mutual matches",
            error: error.message
        });
    }
};