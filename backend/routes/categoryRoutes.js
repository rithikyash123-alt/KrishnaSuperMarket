// routes/categoryRoutes.js
// Routes for category listing and admin category management

const express = require("express");
const router = express.Router();

const {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const {
  authenticateUser,
  requireAdmin,
} = require("../middleware/authMiddleware");

// Public routes (anyone can browse categories)
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

// Protected Admin routes (only Admin can create, modify, or delete categories)
router.post("/", authenticateUser, requireAdmin, createCategory);
router.put("/:id", authenticateUser, requireAdmin, updateCategory);
router.delete("/:id", authenticateUser, requireAdmin, deleteCategory);

module.exports = router;
