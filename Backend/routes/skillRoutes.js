import express from "express";

import {
    addSkill,
    getMySkills,
    removeSkill,
    browseSkills
} from "../controllers/skillController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Add a skill to teach or learn
router.post("/", checkAuth, addSkill);

// Get own skills
router.get("/my-skills", checkAuth, getMySkills);

// Remove a skill from teach or learn list
router.delete("/:type/:skillId", checkAuth, removeSkill);

// Browse available skills
router.get("/", browseSkills);

export default router;