import express from "express";

import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  requestReturn,
  manageReturn,
  getReports
} from "../controllers/orderController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CUSTOMER: Create rental order
router.post("/create", protect, createOrder);

// CUSTOMER: View personal rentals
router.get("/my-orders", protect, getMyOrders);

// ADMIN: View all customer orders
router.get("/all", protect, adminOnly, getAllOrders);

// ADMIN: Reports and analytics
router.get("/reports", protect, adminOnly, getReports);

// CUSTOMER: Request product return
router.post(
  "/:orderId/products/:productId/return",
  protect,
  requestReturn
);

// ADMIN: Manage product return and deposit refund
router.patch(
  "/:orderId/products/:productId/return-management",
  protect,
  adminOnly,
  manageReturn
);

// ADMIN: Update order status
router.put(
  "/:id/status",
  protect,
  adminOnly,
  updateOrderStatus
);

export default router;
