import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            minlength: 2,
            maxlength: 50
        },

        category: {
            type: String,
            trim: true,
            default: "Other",
            maxlength: 50
        },

        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 300
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Skill = mongoose.model("Skill", skillSchema);

export default Skill;