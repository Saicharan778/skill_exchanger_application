
import cron from "node-cron";

import Session from "../models/Session.js";
import createNotification from "./createNotification.js";

const startSessionReminderScheduler = () => {
    cron.schedule("* * * * *", async () => {
        try {
            const now = new Date();

            const reminderWindow = new Date(
                now.getTime() + 15 * 60 * 1000
            );

            const sessions = await Session.find({
                status: "SCHEDULED",
                reminderSentAt: null,
                scheduledAt: {
                    $gt: now,
                    $lte: reminderWindow
                }
            });

            for (const session of sessions) {
                const updatedSession = await Session.findOneAndUpdate(
                    {
                        _id: session._id,
                        status: "SCHEDULED",
                        reminderSentAt: null
                    },
                    {
                        $set: {
                            reminderSentAt: new Date()
                        }
                    },
                    {
                        new: true
                    }
                );

                if (!updatedSession) {
                    continue;
                }

                const participants = [
                    session.teacher,
                    session.learner
                ];

                for (const participantId of participants) {
                    await createNotification({
                        recipient: participantId,
                        type: "SESSION_REMINDER",
                        title: "Upcoming Session Reminder",
                        message: "Your skill exchange session starts within 15 minutes.",
                        relatedId: session._id
                    });
                }

                console.log(
                    `Session reminder processed: ${session._id}`
                );
            }

        } catch (error) {
            console.error(
                "Session reminder scheduler error:",
                error.message
            );
        }
    });

    console.log("Session reminder scheduler started");
};

export default startSessionReminderScheduler;
    