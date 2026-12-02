import express from "express";

import {
  createDamageReport,
  getMyDamageReports,
  getAllDamageReports,
  updateDamageReport
} from "../controllers/damageController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer reports product damage
router.post(
  "/:orderId/products/:productId",
  protect,
  createDamageReport
);

// Customer views own damage reports
router.get(
  "/my-reports",
  protect,
  getMyDamageReports
);

// Admin views all damage reports
router.get(
  "/all",
  protect,
  adminOnly,
  getAllDamageReports
);

// Admin updates damage report
router.patch(
  "/:id",
  protect,
  adminOnly,
  updateDamageReport
);

export default router;