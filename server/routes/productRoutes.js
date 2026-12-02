import express from "express";

import {
  addProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  toggleAvailability
} from "../controllers/productController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route – everyone can view products
router.get("/", getProducts);

// Admin-only routes
router.post("/add", protect, adminOnly, addProduct);

router.put("/:id", protect, adminOnly, updateProduct);

router.delete("/:id", protect, adminOnly, deleteProduct);

router.patch(
  "/:id/availability",
  protect,
  adminOnly,
  toggleAvailability
);

export default router;