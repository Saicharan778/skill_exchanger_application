
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import RefreshSession from "../models/RefreshSession.js";

// Update own profile
const updateProfile = async (req, res) => {
    try {
        const { username, fullName, bio, location } = req.body;

        if (
            username === undefined &&
            fullName === undefined &&
            bio === undefined &&
            location === undefined
        ) {
            return res.status(400).json({
                message: "Please provide at least one field to update"
            });
        }

        const updates = {};

        if (username !== undefined) {
            const cleanUsername = username.trim().toLowerCase();

            if (!/^[a-zA-Z0-9_]{3,30}$/.test(cleanUsername)) {
                return res.status(400).json({
                    message: "Username must contain 3-30 letters, numbers or underscores"
                });
            }

            const existingUser = await User.findOne({
                username: cleanUsername,
                _id: { $ne: req.user._id }
            });

            if (existingUser) {
                return res.status(409).json({
                    message: "Username is already taken"
                });
            }

            updates.username = cleanUsername;
        }

        if (fullName !== undefined) {
            if (typeof fullName !== "string" || !fullName.trim()) {
                return res.status(400).json({
                    message: "Full name cannot be empty"
                });
            }

            updates.fullName = fullName.trim();
        }

        if (bio !== undefined) {
            if (typeof bio !== "string" || bio.length > 500) {
                return res.status(400).json({
                    message: "Bio must not exceed 500 characters"
                });
            }

            updates.bio = bio.trim();
        }

        if (location !== undefined) {
            if (typeof location !== "string" || location.length > 150) {
                return res.status(400).json({
                    message: "Location must not exceed 150 characters"
                });
            }

            updates.location = location.trim();
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            {
                new: true,
                runValidators: true
            }
        );

        return res.status(200).json({
            message: "Profile updated successfully",
            user: {
                id: user._id,
                username: user.username,
                fullName: user.fullName,
                email: user.email,
                profileImage: user.profileImage,
                bio: user.bio,
                location: user.location,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Profile update error:", error.message);

        return res.status(500).json({
            message: "Could not update profile"
        });
    }
};


// Change password
const changePassword = async (req, res) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                message: "All password fields are required"
            });
        }

        if (newPassword.length < 8 || newPassword.length > 72) {
            return res.status(400).json({
                message: "New password must be between 8 and 72 characters"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: "New password and confirm password do not match"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from current password"
            });
        }

        const user = await User.findById(req.user._id).select("+password");

        if (!user || !user.password) {
            return res.status(400).json({
                message: "Password change is not available for this account"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            currentPassword,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Current password is incorrect"
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        user.authProvider = user.googleId ? "both" : "local";

        await user.save();

        await RefreshSession.deleteMany({
            user: user._id
        });

        return res.status(200).json({
            message: "Password changed successfully. Please login again."
        });

    } catch (error) {
        console.error("Change password error:", error.message);

        return res.status(500).json({
            message: "Could not change password"
        });
    }
};


// View another user's public profile
const getPublicProfile = async (req, res) => {
    try {
        const user = await User.findOne({
            username: req.params.username.toLowerCase(),
            isActive: true
        }).select(
            "username fullName profileImage bio location skillsToTeach skillsToLearn createdAt"
        );

        if (!user) {
            return res.status(404).json({
                message: "User profile not found"
            });
        }

        return res.status(200).json({
            user
        });

    } catch (error) {
        console.error("Public profile error:", error.message);

        return res.status(500).json({
            message: "Could not retrieve user profile"
        });
    }
};

export {
    updateProfile,
    changePassword,
    getPublicProfile
};
