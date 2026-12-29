import express from "express";

import {
    updateProfile,
    uploadProfilePhoto,
    deleteProfilePhoto,
    changePassword,
    getPublicProfile
} from "../controllers/userController.js";

import checkAuth from "../middleware/checkAuth.js";
import uploadProfileImage from "../middleware/uploadProfileImage.js";

const router = express.Router();

// Handle profile image upload errors
const handleProfileImageUpload = (req, res, next) => {
    uploadProfileImage.single("profileImage")(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                message: error.message || "Profile image upload failed"
            });
        }

        next();
    });
};

// Update own profile
router.patch("/profile", checkAuth, updateProfile);

// Upload or replace profile image
router.patch(
    "/profile/image",
    checkAuth,
    handleProfileImageUpload,
    uploadProfilePhoto
);

// Delete profile image
router.delete(
    "/profile/image",
    checkAuth,
    deleteProfilePhoto
);

// Change password
router.patch("/change-password", checkAuth, changePassword);

// View another user's public profile
router.get("/:username", getPublicProfile);

export default router;