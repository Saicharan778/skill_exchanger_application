
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            minlength: 3,
            maxlength: 30
        },

        fullName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },

        password: {
            type: String,
            minlength: 8,
            maxlength: 72,
            select: false
        },

        googleId: {
            type: String,
            unique: true,
            sparse: true
        },

        firebaseUid: {
            type: String,
            unique: true,
            sparse: true
        },

        authProvider: {
            type: String,
            enum: ["local", "google", "firebase", "both"],
            default: "local"
        },

        profileImage: {
            type: String,
            default: ""
        },

        profileImagePublicId: {
            type: String,
            default: ""
        },

        bio: {
            type: String,
            maxlength: 500,
            default: ""
        },

        location: {
            type: String,
            default: ""
        },

        role: {
            type: String,
            enum: ["USER", "ADMIN"],
            default: "USER"
        },

        skillsToTeach: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Skill"
            }
        ],

        skillsToLearn: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Skill"
            }
        ],

        isActive: {
            type: Boolean,
            default: true
        },

        isEmailVerified: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// Allow only one ADMIN account in the database.
userSchema.index(
    { role: 1 },
    {
        unique: true,
        partialFilterExpression: {
            role: "ADMIN"
        },
        name: "single_admin_unique_index"
    }
);

const User = mongoose.model("User", userSchema);

export default User;
