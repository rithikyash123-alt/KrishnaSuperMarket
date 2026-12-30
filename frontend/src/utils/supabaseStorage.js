// src/utils/supabaseStorage.js
// Uploads product images via the backend API endpoint (/api/upload/product-image)
// The backend uses the Supabase SERVICE ROLE key, which bypasses RLS policies.
// Direct frontend → Supabase uploads fail with "row-level security policy" errors.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Uploads a product image to Supabase Storage via the backend server.
 * @param {File} file - The image file selected by the user
 * @returns {Promise<string>} The public URL of the uploaded image
 */
export const uploadProductImage = async (file) => {
  if (!file) throw new Error('No image file selected.');

  const token = localStorage.getItem('sri_krishna_token');
  if (!token) throw new Error('You must be logged in to upload images.');

  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`${API_BASE_URL}/upload/product-image`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      // Do NOT set Content-Type — browser sets it automatically with the boundary for multipart/form-data
    },
    body: formData,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `Image upload failed (${response.status})`);
  }

  if (!data?.imageUrl) {
    throw new Error('Server did not return an image URL.');
  }

  return data.imageUrl;
};
