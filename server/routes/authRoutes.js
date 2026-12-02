import express from "express";

import {
  registerUser,
  loginUser,
  getAllUsers
} from "../controllers/authController.js";

import {
  protect,
  adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Customer Registration
router.post("/register", registerUser);

// User Login
router.post("/login", loginUser);

// Admin: Get All Registered Customers
router.get("/users", protect, adminOnly, getAllUsers);

export default router;