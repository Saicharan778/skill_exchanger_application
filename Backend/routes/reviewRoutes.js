import express from "express";

import {
    createReview,
    getUserReviews
} from "../controllers/reviewController.js";

import checkAuth from "../middleware/checkAuth.js";

const router = express.Router();

// Submit a review
router.post("/", checkAuth, createReview);

// Get reviews received by a user
router.get("/:username", getUserReviews);

export default router;