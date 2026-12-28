
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import RefreshSession from "../models/RefreshSession.js";
import {
    generateAccessToken,
    generateRefreshToken,
    hashRefreshToken
} from "../utils/generateTokens.js";

const googleClient = new OAuth2Client();

const cookieOptions = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth",
    maxAge: Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7) * 24 * 60 * 60 * 1000
});

const createSession = async (user, res) => {
    const refreshToken = generateRefreshToken();

    await RefreshSession.create({
        user: user._id,
        tokenHash: hashRefreshToken(refreshToken),
        expiresAt: new Date(
            Date.now() +
            Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7) *
            24 * 60 * 60 * 1000
        )
    });

    res.cookie("refreshToken", refreshToken, cookieOptions());

    return generateAccessToken(user);
};

const sendAuthResponse = async (user, res, statusCode = 200) => {
    const accessToken = await createSession(user, res);

    return res.status(statusCode).json({
        message: "Authentication successful",
        accessToken,
        user: {
            id: user._id,
            username: user.username,
            fullName: user.fullName,
            email: user.email,
            profileImage: user.profileImage,
            bio: user.bio,
            location: user.location,
            role: user.role,
            skillsToTeach: user.skillsToTeach,
            skillsToLearn: user.skillsToLearn
        }
    });
};

const register = async (req, res) => {
    try {
        const { username, fullName, email, password } = req.body;

        if (!username || !fullName || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const cleanUsername = username.trim().toLowerCase();
        const cleanEmail = email.trim().toLowerCase();

        if (!/^[a-zA-Z0-9_]{3,30}$/.test(cleanUsername)) {
            return res.status(400).json({
                message: "Username must contain 3-30 letters, numbers or underscores"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address"
            });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                message: "Password must be between 8 and 72 characters"
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: cleanEmail },
                { username: cleanUsername }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email or username already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            username: cleanUsername,
            fullName: fullName.trim(),
            email: cleanEmail,
            password: hashedPassword,
            authProvider: "local",
            role: "USER"
        });

        return sendAuthResponse(user, res, 201);

    } catch (error) {
        console.error("Registration error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email or username already exists"
            });
        }

        return res.status(500).json({
            message: "Registration failed"
        });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user || !user.password) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "Your account is inactive"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        return sendAuthResponse(user, res);

    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Login failed"
        });
    }
};

const googleLogin = async (req, res) => {
    try {
        const { idToken } = req.body;

        if (!idToken) {
            return res.status(400).json({
                message: "Google ID token is required"
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        if (!payload || !payload.email || !payload.email_verified) {
            return res.status(401).json({
                message: "Google account verification failed"
            });
        }

        const email = payload.email.toLowerCase();

        let user = await User.findOne({
            googleId: payload.sub
        });

        if (!user) {
            user = await User.findOne({ email }).select("+password");

            if (user) {
                user.googleId = payload.sub;
                user.authProvider = user.password ? "both" : "google";

                if (!user.isEmailVerified) {
                    user.isEmailVerified = true;
                }

                await user.save();
            } else {
                const baseUsername = email.split("@")[0]
                    .replace(/[^a-z0-9_]/g, "")
                    .slice(0, 20) || "user";

                let username = `${baseUsername}_${Math.floor(
                    1000 + Math.random() * 9000
                )}`;

                while (await User.exists({ username })) {
                    username = `${baseUsername}_${Math.floor(
                        1000 + Math.random() * 9000
                    )}`;
                }

                user = await User.create({
                    username,
                    fullName: payload.name || baseUsername,
                    email,
                    googleId: payload.sub,
                    authProvider: "google",
                    profileImage: payload.picture || "",
                    isEmailVerified: true
                });
            }
        }

        if (!user.isActive) {
            return res.status(403).json({
                message: "Your account is inactive"
            });
        }

        return sendAuthResponse(user, res);

    } catch (error) {
        console.error("Google login error:", error.message);

        return res.status(401).json({
            message: "Google authentication failed"
        });
    }
};

const refreshAccessToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh token not found"
            });
        }

        const tokenHash = hashRefreshToken(refreshToken);

        const session = await RefreshSession.findOne({
            tokenHash,
            expiresAt: { $gt: new Date() }
        });

        if (!session) {
            res.clearCookie("refreshToken", cookieOptions());

            return res.status(401).json({
                message: "Invalid or expired refresh token"
            });
        }

        const user = await User.findById(session.user);

        if (!user || !user.isActive) {
            await RefreshSession.deleteOne({ _id: session._id });
            res.clearCookie("refreshToken", cookieOptions());

            return res.status(401).json({
                message: "User not found or inactive"
            });
        }

        const newRefreshToken = generateRefreshToken();

        session.tokenHash = hashRefreshToken(newRefreshToken);
        session.expiresAt = new Date(
            Date.now() +
            Number(process.env.REFRESH_TOKEN_EXPIRES_DAYS || 7) *
            24 * 60 * 60 * 1000
        );

        await session.save();

        res.cookie("refreshToken", newRefreshToken, cookieOptions());

        const accessToken = generateAccessToken(user);

        return res.status(200).json({
            message: "Access token refreshed",
            accessToken
        });

    } catch (error) {
        console.error("Refresh token error:", error.message);

        return res.status(500).json({
            message: "Could not refresh access token"
        });
    }
};

const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (refreshToken) {
            await RefreshSession.deleteOne({
                tokenHash: hashRefreshToken(refreshToken)
            });
        }

        res.clearCookie("refreshToken", cookieOptions());

        return res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error.message);

        return res.status(500).json({
            message: "Logout failed"
        });
    }
};

const getMe = async (req, res) => {
    return res.status(200).json({
        user: {
            id: req.user._id,
            username: req.user.username,
            fullName: req.user.fullName,
            email: req.user.email,
            profileImage: req.user.profileImage,
            bio: req.user.bio,
            location: req.user.location,
            role: req.user.role,
            skillsToTeach: req.user.skillsToTeach,
            skillsToLearn: req.user.skillsToLearn
        }
    });
};

export {
    register,
    login,
    googleLogin,
    refreshAccessToken,
    logout,
    getMe
};
