import express from "express";

import {
  createDispute,
  getMyDisputes,
  getAllDisputes,
  updateDispute
} from "../controllers/disputeController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer Routes
router.post("/:orderId", protect, createDispute);
router.get("/my-disputes", protect, getMyDisputes);

// Admin Routes
router.get("/all", protect, adminOnly, getAllDisputes);
router.patch("/:id", protect, adminOnly, updateDispute);

// IMPORTANT: DEFAULT EXPORT
export default router;