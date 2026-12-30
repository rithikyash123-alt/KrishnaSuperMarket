// routes/userRoutes.js
// Routes for user registration, login, and profile

const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getProfile,
} = require("../controllers/authController");
const { authenticateUser } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes (Requires valid JWT token)
router.get("/profile", authenticateUser, getProfile);

module.exports = router;
