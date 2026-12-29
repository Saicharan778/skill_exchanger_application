import express from "express";

import {
    register,
    login,
    firebaseLogin,
    refreshAccessToken,
    logout,
    getMe
} from "../controllers/authController.js";

import {
    forgotPassword,
    resetPassword
} from "../controllers/passwordResetController.js";

import checkAuth from "../middleware/checkAuth.js";
import loginLimiter from "../middleware/loginLimiter.js";
import passwordResetLimiter from "../middleware/passwordResetLimiter.js";

const router = express.Router();

// User registration
router.post("/register", loginLimiter, register);

// User login
router.post("/login", loginLimiter, login);

// Firebase Google login
router.post("/firebase", loginLimiter, firebaseLogin);

// Refresh access token
router.post("/refresh", refreshAccessToken);

// User logout
router.post("/logout", logout);

// Get logged-in user
router.get("/me", checkAuth, getMe);

// Forgot password - Send OTP
router.post("/forgot-password", passwordResetLimiter, forgotPassword);

// Reset password - Verify OTP and update password
router.post("/reset-password", passwordResetLimiter, resetPassword);

export default router;