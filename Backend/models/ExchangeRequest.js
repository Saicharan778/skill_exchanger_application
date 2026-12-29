import mongoose from "mongoose";

const exchangeRequestSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        receiver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        skillToTeach: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Skill",
            required: true
        },

        skillToLearn: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Skill",
            required: true
        },

        message: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        status: {
            type: String,
            enum: ["PENDING", "ACCEPTED", "REJECTED", "CANCELLED"],
            default: "PENDING"
        }
    },
    {
        timestamps: true
    }
);

exchangeRequestSchema.index({
    sender: 1,
    receiver: 1,
    status: 1
});

const ExchangeRequest = mongoose.model(
    "ExchangeRequest",
    exchangeRequestSchema
);

export default ExchangeRequest;