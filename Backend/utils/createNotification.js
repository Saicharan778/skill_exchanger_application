import Notification from "../models/Notification.js";
import { getIO } from "./socket.js";

const createNotification = async ({
    recipient,
    sender = null,
    type,
    title,
    message,
    relatedId = null
}) => {
    try {
        const notification = await Notification.create({
            recipient,
            sender,
            type,
            title,
            message,
            relatedId
        });

        // Send notification to the recipient in real time
        const io = getIO();

        if (io) {
            io.to(`user_${recipient}`).emit(
                "new_notification",
                notification
            );
        }

        return notification;

    } catch (error) {
        console.error("Notification creation failed:", error.message);
        return null;
    }
};

export default createNotification;