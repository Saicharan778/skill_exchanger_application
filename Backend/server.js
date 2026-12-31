import "dotenv/config";

import { createServer } from "http";
import { Server } from "socket.io";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import skillRoutes from "./routes/skillRoutes.js";
import discoveryRoutes from "./routes/discoveryRoutes.js";
import exchangeRequestRoutes from "./routes/exchangeRequestRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

import socketAuth from "./middleware/socketAuth.js";
import chatSocket from "./socket/chatSocket.js";

import startSessionReminderScheduler from "./utils/sessionReminderScheduler.js";
import { setIO } from "./utils/socket.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
}));

// Request parsing
app.use(express.json());
app.use(cookieParser());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/skills", skillRoutes);
app.use("/api/discovery", discoveryRoutes);
app.use("/api/exchange-requests", exchangeRequestRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Skill Exchanger API is running"
    });
});

// Create HTTP server
const httpServer = createServer(app);

// Configure Socket.IO
const io = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_URL || "http://localhost:5173",
        methods: ["GET", "POST"],
        credentials: true
    }
});

// Store Socket.IO instance for notification delivery
setIO(io);

// Socket authentication
io.use(socketAuth);

// Initialize chat Socket.IO events
chatSocket(io);

const PORT = process.env.PORT || 5001;

const startServer = async () => {
    if (!process.env.MONGO_URI) {
        console.error("MONGO_URI is missing in .env");
        process.exit(1);
    }

    if (
        !process.env.JWT_ACCESS_SECRET ||
        process.env.JWT_ACCESS_SECRET === "REPLACE_WITH_RANDOM_SECRET"
    ) {
        console.error("Please configure JWT_ACCESS_SECRET in .env");
        process.exit(1);
    }

    await connectDB();

    // Start automatic session reminders
    startSessionReminderScheduler();

    httpServer.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log("Socket.IO server initialized");
    });
};

startServer();