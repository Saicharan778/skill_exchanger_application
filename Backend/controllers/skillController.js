import mongoose from "mongoose";

import Skill from "../models/Skill.js";
import User from "../models/User.js";

// Add a skill to teach or learn
const addSkill = async (req, res) => {
    try {
        const { name, category, description, type } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Skill name is required"
            });
        }

        if (!["teach", "learn"].includes(type)) {
            return res.status(400).json({
                message: "Type must be either teach or learn"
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

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        let skill = await Skill.findOne({
            name: cleanName,
            isActive: true
        });

        if (!skill) {
            try {
                skill = await Skill.create({
                    name: cleanName,
                    category: category?.trim() || "Other",
                    description: description?.trim() || "",
                    createdBy: user._id
                });
            } catch (error) {
                if (error.code === 11000) {
                    skill = await Skill.findOne({
                        name: cleanName,
                        isActive: true
                    });
                } else {
                    throw error;
                }
            }
        }

        if (!skill) {
            return res.status(500).json({
                message: "Could not add skill"
            });
        }

        const skillField = type === "teach"
            ? "skillsToTeach"
            : "skillsToLearn";

        if (user[skillField].some(
            (id) => id.toString() === skill._id.toString()
        )) {
            return res.status(409).json({
                message: "Skill already exists in your list"
            });
        }

        user[skillField].push(skill._id);

        await user.save();

        return res.status(201).json({
            message: "Skill added successfully",
            type,
            skill
        });

    } catch (error) {
        console.error("Add skill error:", error.message);

        return res.status(500).json({
            message: "Could not add skill"
        });
    }
};


// Get own skills
const getMySkills = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select("skillsToTeach skillsToLearn")
            .populate("skillsToTeach")
            .populate("skillsToLearn");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        return res.status(200).json({
            skillsToTeach: user.skillsToTeach,
            skillsToLearn: user.skillsToLearn
        });

    } catch (error) {
        console.error("Get my skills error:", error.message);

        return res.status(500).json({
            message: "Could not retrieve your skills"
        });
    }
};


// Remove a skill from teach or learn list
const removeSkill = async (req, res) => {
    try {
        const { skillId, type } = req.params;

        if (!mongoose.Types.ObjectId.isValid(skillId)) {
            return res.status(400).json({
                message: "Invalid skill ID"
            });
        }

        if (!["teach", "learn"].includes(type)) {
            return res.status(400).json({
                message: "Type must be either teach or learn"
            });
        }

        const skillField = type === "teach"
            ? "skillsToTeach"
            : "skillsToLearn";

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const skillExists = user[skillField].some(
            (id) => id.toString() === skillId
        );

        if (!skillExists) {
            return res.status(404).json({
                message: "Skill not found in your list"
            });
        }

        user[skillField] = user[skillField].filter(
            (id) => id.toString() !== skillId
        );

        await user.save();

        return res.status(200).json({
            message: "Skill removed successfully"
        });

    } catch (error) {
        console.error("Remove skill error:", error.message);

        return res.status(500).json({
            message: "Could not remove skill"
        });
    }
};


// Browse available skills
const browseSkills = async (req, res) => {
    try {
        const { search, category } = req.query;

        const filter = {
            isActive: true
        };

        if (search) {
            filter.name = {
                $regex: search.trim(),
                $options: "i"
            };
        }

        if (category) {
            filter.category = {
                $regex: `^${category.trim()}$`,
                $options: "i"
            };
        }

        const skills = await Skill.find(filter)
            .select("name category description")
            .sort({ name: 1 });

        return res.status(200).json({
            count: skills.length,
            skills
        });

    } catch (error) {
        console.error("Browse skills error:", error.message);

        return res.status(500).json({
            message: "Could not retrieve available skills"
        });
    }
};


export {
    addSkill,
    getMySkills,
    removeSkill,
    browseSkills
};