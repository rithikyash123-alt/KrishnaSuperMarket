// routes/uploadRoutes.js
// Image upload route — admin only, uses multer (memory storage) + Supabase service role

const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authenticateUser, requireAdmin } = require('../middleware/authMiddleware');
const { uploadProductImage } = require('../controllers/uploadController');

// Store file in memory (buffer) — no disk writes needed
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, WEBP, GIF allowed.'));
    }
  },
});

// POST /api/upload/product-image  — Admin only
router.post(
  '/product-image',
  authenticateUser,
  requireAdmin,
  upload.single('image'),
  uploadProductImage
);

module.exports = router;
