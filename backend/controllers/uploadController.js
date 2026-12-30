// controllers/uploadController.js
// Handles product image uploads to Supabase Storage using the service role key (bypasses RLS)

const supabase = require('../config/supabase');

const BUCKET_NAME = 'product-images';

/**
 * POST /api/upload/product-image
 * Accepts multipart/form-data with field "image"
 * Returns { imageUrl: "https://..." }
 */
const uploadProductImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file provided.' });
    }

    const file = req.file;

    // Validate MIME type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file type. Allowed: JPEG, PNG, WEBP, GIF.',
      });
    }

    // Build a unique filename
    const ext = file.originalname.split('.').pop().toLowerCase();
    const fileName = `products/${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${ext}`;

    // Upload buffer to Supabase Storage via service role key (bypasses RLS)
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('[Supabase Upload Error]', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Failed to upload image to Supabase Storage.',
      });
    }

    // Get the public URL
    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    if (!publicUrlData?.publicUrl) {
      return res.status(500).json({
        success: false,
        message: 'Image uploaded but failed to generate public URL.',
      });
    }

    return res.status(200).json({
      success: true,
      imageUrl: publicUrlData.publicUrl,
    });
  } catch (err) {
    console.error('[uploadProductImage Error]', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Internal server error during image upload.',
    });
  }
};

module.exports = { uploadProductImage };
