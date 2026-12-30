// routes/productRoutes.js
// Routes for product catalog and admin product management

const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const {
  authenticateUser,
  requireAdmin,
} = require("../middleware/authMiddleware");

// Public routes (anyone can view products)
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// Protected Admin routes (only Admin can add, edit, or remove products)
router.post("/", authenticateUser, requireAdmin, createProduct);
router.put("/:id", authenticateUser, requireAdmin, updateProduct);
router.delete("/:id", authenticateUser, requireAdmin, deleteProduct);

module.exports = router;
