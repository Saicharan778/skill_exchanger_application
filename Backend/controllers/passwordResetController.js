
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import PasswordResetOTP from "../models/PasswordResetOTP.js";
import RefreshSession from "../models/RefreshSession.js";

import sendEmail from "../config/mailer.js";

import {
    generateOTP,
    hashOTP
} from "../utils/generateOTP.js";

// Forgot Password
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const cleanEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: cleanEmail,
            isActive: true
        });

        if (!user) {
            return res.status(200).json({
                message: "If the account exists, an OTP has been sent"
            });
        }

        const otp = generateOTP();

        await PasswordResetOTP.findOneAndUpdate(
            { user: user._id },
            {
                otpHash: hashOTP(otp),
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
                attempts: 0
            },
            {
                upsert: true,
                new: true,
                setDefaultsOnInsert: true
            }
        );

        try {
            await sendEmail({
                to: user.email,
                subject: "Skill Exchanger - Password Reset OTP",
                html: `
                    <h2>Skill Exchanger</h2>
                    <p>Hello ${user.fullName},</p>
                    <p>Your password reset OTP is:</p>
                    <h1>${otp}</h1>
                    <p>This OTP expires in 5 minutes.</p>
                    <p>If you did not request this, please ignore this email.</p>
                `
            });
        } catch (emailError) {
            await PasswordResetOTP.deleteOne({
                user: user._id
            });

            throw emailError;
        }

        return res.status(200).json({
            message: "If the account exists, an OTP has been sent"
        });

    } catch (error) {
        console.error("Forgot password error:", error.message);

        return res.status(500).json({
            message: "Could not process password reset request"
        });
    }
};


// Reset Password
const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                message: "Email, OTP and new password are required"
            });
        }

        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                message: "Please enter a valid 6-digit OTP"
            });
        }

        if (newPassword.length < 8 || newPassword.length > 72) {
            return res.status(400).json({
                message: "Password must be between 8 and 72 characters"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
            isActive: true
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        const resetRecord = await PasswordResetOTP.findOne({
            user: user._id
        });

        if (!resetRecord || resetRecord.expiresAt <= new Date()) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        if (resetRecord.attempts >= 5) {
            await PasswordResetOTP.deleteOne({
                _id: resetRecord._id
            });

            return res.status(429).json({
                message: "Too many incorrect attempts. Request a new OTP."
            });
        }

        if (hashOTP(otp) !== resetRecord.otpHash) {
            resetRecord.attempts += 1;

            await resetRecord.save();

            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        user.password = hashedPassword;
        user.authProvider = (user.googleId || user.firebaseUid)
            ? "both"
            : "local";

        await user.save();

        await PasswordResetOTP.deleteOne({
            _id: resetRecord._id
        });

        await RefreshSession.deleteMany({
            user: user._id
        });

        return res.status(200).json({
            message: "Password reset successfully. Please login again."
        });

    } catch (error) {
        console.error("Reset password error:", error.message);

        return res.status(500).json({
            message: "Password reset failed"
        });
    }
};

export {
    forgotPassword,
    resetPassword
};
