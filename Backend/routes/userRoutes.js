
import express from "express";

import {
    updateProfile,
    changePassword,
    getPublicProfile
} from "../controllers/userController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Update own profile
router.patch("/profile", checkAuth, updateProfile);

// Change password
router.patch("/change-password", checkAuth, changePassword);

// View another user's public profile
router.get("/:username", getPublicProfile);

export default router;
