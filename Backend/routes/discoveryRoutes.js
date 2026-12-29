import express from "express";

import {
    findTeachers,
    findLearners,
    getMutualMatches
} from "../controllers/discoveryController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Find users who can teach a skill
router.get("/teachers", checkAuth, findTeachers);

// Find users who want to learn a skill
router.get("/learners", checkAuth, findLearners);

// Find mutual skill exchange opportunities
router.get("/matches", checkAuth, getMutualMatches);

export default router;