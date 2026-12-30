// middleware/authMiddleware.js
// Middleware to authenticate users and enforce admin permissions

const jwt = require("jsonwebtoken");

/**
 * Middleware: authenticateUser
 * Verifies the JWT token from the Authorization header (format: "Bearer <token>").
 * If valid, attaches { userId, role } to req.user.
 */
const authenticateUser = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Check if authorization header is provided
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. No token provided or token format is invalid. Use 'Bearer <token>'.",
    });
  }

  // Extract token from 'Bearer <token>'
  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach decoded user info to the request object
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token. Please log in again.",
    });
  }
};

/**
 * Middleware: requireAdmin
 * Ensures that the authenticated user has the 'ADMIN' role.
 * Must be used after authenticateUser.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Access forbidden. Admin rights required for this operation.",
    });
  }
  next();
};

module.exports = {
  authenticateUser,
  requireAdmin,
};
