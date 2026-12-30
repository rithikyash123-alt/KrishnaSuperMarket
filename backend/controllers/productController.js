// controllers/productController.js
// Handles Product CRUD operations for Sri Krishna Super Market

const prisma = require("../config/db");

/**
 * Get all products
 * Method: GET /api/products (Public)
 * Supports query params: ?categoryId=1&search=apple
 */
const getAllProducts = async (req, res, next) => {
  try {
    const { categoryId, search } = req.query;

    const whereClause = {};

    // Optional category filter
    if (categoryId) {
      const parsedCatId = parseInt(categoryId, 10);
      if (!isNaN(parsedCatId)) {
        whereClause.categoryId = parsedCatId;
      }
    }

    // Optional search filter (case-insensitive product name matching)
    if (search && search.trim()) {
      whereClause.name = {
        contains: search.trim(),
        mode: "insensitive",
      };
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
      },
      orderBy: { id: "asc" },
    });

    return res.status(200).json(products);
  } catch (error) {
    next(error);
  }
};

/**
 * Get a single product by ID
 * Method: GET /api/products/:id (Public)
 */
const getProductById = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id, 10);
    if (isNaN(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
      },
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    return res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new product
 * Method: POST /api/products (Admin only)
 */
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      price,
      stock,
      image,
      calories,
      protein,
      carbs,
      fat,
      categoryId,
    } = req.body;

    // Validate required fields
    if (!name || price === undefined || price === null) {
      return res.status(400).json({
        message: "Product name and price are required.",
      });
    }

    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({
        message: "Price must be a valid positive number.",
      });
    }

    let parsedCategoryId = null;
    if (categoryId !== undefined && categoryId !== null && categoryId !== '') {
      parsedCategoryId = parseInt(categoryId, 10);
      if (isNaN(parsedCategoryId)) {
        return res.status(400).json({ message: "Invalid categoryId." });
      }

      // Verify category exists
      const catExists = await prisma.category.findUnique({
        where: { id: parsedCategoryId },
      });
      if (!catExists) {
        return res.status(404).json({ message: "Specified category does not exist." });
      }
    }

    const parseNumOrNull = (val) => {
      if (val === undefined || val === null || val === "" || isNaN(Number(val))) return null;
      return parseFloat(val);
    };

    const product = await prisma.product.create({
      data: {
        name: name.trim(),
        price: numericPrice,
        stock: stock !== undefined && stock !== null && stock !== '' ? parseInt(stock, 10) || 0 : 0,
        image: image || null,
        calories: parseNumOrNull(calories),
        protein: parseNumOrNull(protein),
        carbs: parseNumOrNull(carbs),
        fat: parseNumOrNull(fat),
        categoryId: parsedCategoryId,
      },
      include: {
        category: true,
      },
    });

    return res.status(201).json({
      message: "Product created successfully!",
      product,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing product
 * Method: PUT /api/products/:id (Admin only)
 */
const updateProduct = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id, 10);
    if (isNaN(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    const {
      name,
      price,
      stock,
      image,
      calories,
      protein,
      carbs,
      fat,
      categoryId,
    } = req.body;

    const dataToUpdate = {};

    if (name !== undefined && name !== null) dataToUpdate.name = name.trim();
    if (price !== undefined && price !== null) {
      const numericPrice = parseFloat(price);
      if (isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: "Price must be a valid positive number." });
      }
      dataToUpdate.price = numericPrice;
    }
    if (stock !== undefined && stock !== null && stock !== '') {
      const parsedStock = parseInt(stock, 10);
      dataToUpdate.stock = isNaN(parsedStock) ? 0 : parsedStock;
    }
    if (image !== undefined) dataToUpdate.image = image || null;

    const parseNumOrNull = (val) => {
      if (val === undefined || val === null || val === "" || isNaN(Number(val))) return null;
      return parseFloat(val);
    };

    if (calories !== undefined) dataToUpdate.calories = parseNumOrNull(calories);
    if (protein !== undefined) dataToUpdate.protein = parseNumOrNull(protein);
    if (carbs !== undefined) dataToUpdate.carbs = parseNumOrNull(carbs);
    if (fat !== undefined) dataToUpdate.fat = parseNumOrNull(fat);

    if (categoryId !== undefined) {
      if (categoryId === null || categoryId === '') {
        dataToUpdate.categoryId = null;
      } else {
        const parsedCatId = parseInt(categoryId, 10);
        if (isNaN(parsedCatId)) {
          return res.status(400).json({ message: "Invalid categoryId." });
        }
        const catExists = await prisma.category.findUnique({
          where: { id: parsedCatId },
        });
        if (!catExists) {
          return res.status(404).json({ message: "Specified category does not exist." });
        }
        dataToUpdate.categoryId = parsedCatId;
      }
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: dataToUpdate,
      include: {
        category: true,
      },
    });

    return res.status(200).json({
      message: "Product updated successfully!",
      product: updatedProduct,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Product not found." });
    }
    next(error);
  }
};

/**
 * Delete a product
 * Method: DELETE /api/products/:id (Admin only)
 */
const deleteProduct = async (req, res, next) => {
  try {
    const productId = parseInt(req.params.id, 10);
    if (isNaN(productId)) {
      return res.status(400).json({ message: "Invalid product ID." });
    }

    await prisma.product.delete({
      where: { id: productId },
    });

    return res.status(200).json({
      message: "Product deleted successfully!",
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Product not found." });
    }
    next(error);
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
