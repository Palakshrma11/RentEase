import express from "express";

import {
  createMaintenanceRequest,
  getMyMaintenanceRequests,
  getAllMaintenanceRequests,
  updateMaintenanceStatus
} from "../controllers/maintenanceController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/:orderId/products/:productId",
  protect,
  createMaintenanceRequest
);

router.get(
  "/my-requests",
  protect,
  getMyMaintenanceRequests
);

router.get(
  "/all",
  protect,
  adminOnly,
  getAllMaintenanceRequests
);

router.patch(
  "/:id/status",
  protect,
  adminOnly,
  updateMaintenanceStatus
);

export default router;