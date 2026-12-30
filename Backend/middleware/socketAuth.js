
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const socketAuth = async (socket, next) => {
    try {
        const token = socket.handshake.auth?.token;

        if (!token) {
            return next(new Error("Authentication required. Please login."));
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_ACCESS_SECRET
        );

        const user = await User.findById(decoded.id);

        if (!user || !user.isActive) {
            return next(new Error("User not found or account inactive."));
        }

        socket.user = user;

        next();

    } catch (error) {
        return next(new Error("Invalid or expired access token."));
    }
};

export default socketAuth;
