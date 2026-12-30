// controllers/categoryController.js
// Handles Category CRUD operations for Sri Krishna Super Market

const prisma = require("../config/db");

/**
 * Get all categories
 * Method: GET /api/categories (Public)
 */
const getAllCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: "asc" },
    });

    return res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single category by ID with its products
 * Method: GET /api/categories/:id (Public)
 */
const getCategoryById = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id, 10);
    if (isNaN(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const category = await prisma.category.findUnique({
      where: { id: categoryId },
      include: {
        products: true,
      },
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    return res.status(200).json(category);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new category
 * Method: POST /api/categories (Admin only)
 */
const createCategory = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const trimmedName = name.trim();

    // Check if category already exists
    const existing = await prisma.category.findUnique({
      where: { name: trimmedName },
    });

    if (existing) {
      return res.status(409).json({ message: "Category with this name already exists." });
    }

    const category = await prisma.category.create({
      data: { name: trimmedName },
    });

    return res.status(201).json({
      message: "Category created successfully!",
      category,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing category
 * Method: PUT /api/categories/:id (Admin only)
 */
const updateCategory = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id, 10);
    if (isNaN(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const updatedCategory = await prisma.category.update({
      where: { id: categoryId },
      data: { name: name.trim() },
    });

    return res.status(200).json({
      message: "Category updated successfully!",
      category: updatedCategory,
    });
  } catch (error) {
    // If record not found in Prisma, error code is P2025
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Category not found." });
    }
    next(error);
  }
};

/**
 * Delete a category
 * Method: DELETE /api/categories/:id (Admin only)
 */
const deleteCategory = async (req, res, next) => {
  try {
    const categoryId = parseInt(req.params.id, 10);
    if (isNaN(categoryId)) {
      return res.status(400).json({ message: "Invalid category ID." });
    }

    await prisma.category.delete({
      where: { id: categoryId },
    });

    return res.status(200).json({
      message: "Category deleted successfully!",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Category not found." });
    }
    next(error);
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
