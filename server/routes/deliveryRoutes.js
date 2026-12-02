import express from "express";

import {
  createDelivery,
  getMyDeliveries,
  getAllDeliveries,
  updateDelivery
} from "../controllers/deliveryController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Admin creates a delivery record
router.post("/:orderId", protect, adminOnly, createDelivery);

// Customer views their own deliveries
router.get("/my-deliveries", protect, getMyDeliveries);

// Admin views all deliveries
router.get("/all", protect, adminOnly, getAllDeliveries);

// Admin updates delivery and pickup information
router.patch("/:id", protect, adminOnly, updateDelivery);

export default router;