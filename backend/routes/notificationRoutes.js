// routes/notificationRoutes.js
// Routes for user notification queries and updates

const express = require("express");
const router = express.Router();

const {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

const { authenticateUser } = require("../middleware/authMiddleware");

// All notification routes require authenticated user
router.get("/my-notifications", authenticateUser, getMyNotifications);
router.put("/:id/read", authenticateUser, markAsRead);
router.put("/read-all", authenticateUser, markAllAsRead);

module.exports = router;
