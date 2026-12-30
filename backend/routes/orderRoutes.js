// routes/orderRoutes.js
// Routes for placing, tracking, and verifying customer orders

const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  verifyPickupAndDeliver,
} = require("../controllers/orderController");

const {
  authenticateUser,
  requireAdmin,
} = require("../middleware/authMiddleware");

// Customer routes (Protected: requires customer login)
router.post("/", authenticateUser, createOrder);
router.get("/my-orders", authenticateUser, getMyOrders);
router.get("/:id", authenticateUser, getOrderById);

// Admin routes (Protected: requires admin login)
router.get("/", authenticateUser, requireAdmin, getAllOrders);
router.put("/:id/status", authenticateUser, requireAdmin, updateOrderStatus);
router.post("/:id/verify-pickup", authenticateUser, requireAdmin, verifyPickupAndDeliver);

module.exports = router;
