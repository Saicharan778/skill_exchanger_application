
import mongoose from "mongoose";

const refreshSessionSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        tokenHash: {
            type: String,
            required: true,
            unique: true
        },

        expiresAt: {
            type: Date,
            required: true
        }
    },
    {
        timestamps: true
    }
);

refreshSessionSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const RefreshSession = mongoose.model(
    "RefreshSession",
    refreshSessionSchema
);

export default RefreshSession;
