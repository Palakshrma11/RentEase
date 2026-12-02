import express from "express";

import {
  addServiceArea,
  getAllServiceAreas,
  checkServiceArea,
  updateServiceArea,
  deleteServiceArea
} from "../controllers/serviceAreaController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CUSTOMER: Check PIN code availability
router.get("/check/:pincode", checkServiceArea);

// ADMIN: Add service area
router.post("/", protect, adminOnly, addServiceArea);

// ADMIN: Get all service areas
router.get("/all", protect, adminOnly, getAllServiceAreas);

// ADMIN: Update service area
router.put("/:id", protect, adminOnly, updateServiceArea);

// ADMIN: Delete service area
router.delete("/:id", protect, adminOnly, deleteServiceArea);

export default router;
