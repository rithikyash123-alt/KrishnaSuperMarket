// src/components/AdminProductModal.jsx
// Modal component for creating or editing products with Supabase image upload

import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Loader2, Image as ImageIcon, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { uploadProductImage } from '../utils/supabaseStorage';
import productApi from '../api/productApi';

export default function AdminProductModal({ isOpen, onClose, productToEdit, onProductSaved, categories = [] }) {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    stock: '',
    categoryId: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    image: '',
  });

  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (productToEdit) {
      setFormData({
        name: productToEdit.name || '',
        price: productToEdit.price !== undefined ? productToEdit.price : '',
        stock: productToEdit.stock !== undefined ? productToEdit.stock : '',
        categoryId: productToEdit.categoryId || '',
        calories: productToEdit.calories || '',
        protein: productToEdit.protein || '',
        carbs: productToEdit.carbs || '',
        fat: productToEdit.fat || '',
        image: productToEdit.image || '',
      });
      setImagePreview(productToEdit.image || '');
    } else {
      setFormData({
        name: '',
        price: '',
        stock: '0',
        categoryId: '',
        calories: '',
        protein: '',
        carbs: '',
        fat: '',
        image: '',
      });
      setImagePreview('');
    }
    setSelectedFile(null);
    setError('');
    setSuccessMsg('');
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };


  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Local validation
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setError('Please select a valid image file (JPEG, PNG, WEBP, GIF).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds 5MB limit.');
      return;
    }

    setError('');
    setSelectedFile(file);

    // Generate local preview URL
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);

    if (e.target) e.target.blur();
  };

  const handleClearImage = () => {
    setSelectedFile(null);
    setImagePreview(productToEdit?.image || '');
    setFormData((prev) => ({ ...prev, image: productToEdit?.image || '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!formData.name.trim()) {
      setError('Product name is required.');
      return;
    }

    if (formData.price === '' || isNaN(formData.price) || Number(formData.price) < 0) {
      setError('Valid price is required.');
      return;
    }

    try {
      setSubmitting(true);
      let finalImageUrl = formData.image;

      // If a new image file was chosen, upload it to Supabase Storage first
      if (selectedFile) {
        setUploadingImage(true);
        finalImageUrl = await uploadProductImage(selectedFile);
        setUploadingImage(false);
      }

      const parseNum = (val) => {
        if (val === '' || val === null || val === undefined || isNaN(Number(val))) return null;
        return parseFloat(val);
      };

      const payload = {
        name: formData.name.trim(),
        price: parseFloat(formData.price),
        stock: formData.stock !== '' && !isNaN(Number(formData.stock)) ? parseInt(formData.stock, 10) : 0,
        image: finalImageUrl || null,
        categoryId: formData.categoryId ? parseInt(formData.categoryId, 10) : null,
        calories: parseNum(formData.calories),
        protein: parseNum(formData.protein),
        carbs: parseNum(formData.carbs),
        fat: parseNum(formData.fat),
      };

      if (productToEdit) {
        await productApi.update(productToEdit.id, payload);
        onProductSaved('Product updated successfully!');
      } else {
        await productApi.create(payload);
        onProductSaved('Product created successfully with image!');
      }

      onClose();

    } catch (err) {
      console.error('Error saving product:', err);
      setError(err.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
      setUploadingImage(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          boxShadow: '0 25px 60px -12px rgba(10, 24, 48, 0.35)',
          width: '100%',
          maxWidth: '720px',
          maxHeight: '92vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'fadeIn 0.2s ease',
          border: '1.5px solid rgba(245, 158, 11, 0.35)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.25rem 2rem',
            background: 'linear-gradient(135deg, #0b1e3f 0%, #162f5f 100%)',
            color: '#ffffff',
            borderBottom: '2px solid rgba(245, 158, 11, 0.4)',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: '800', margin: 0, color: '#ffffff' }}>
              {productToEdit ? 'Edit Product Details' : 'Add New Product to Catalog'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: '#cbd5e1', margin: '0.2rem 0 0 0' }}>
              Sri Krishna Super Market &bull; Product Inventory &amp; Pricing Management
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              color: '#ffffff',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-8 space-y-6 overflow-y-auto flex-1">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm font-medium">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm font-medium">
              <CheckCircle className="w-5 h-5 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Image Upload Box */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-800">Product Image &amp; Media</label>

            {/* Large Image Preview Area */}
            <div
              className="relative w-full rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/80 overflow-hidden flex items-center justify-center p-3 shadow-inner"
              style={{ width: '100%', height: '240px' }}
            >
              {imagePreview ? (
                <>
                  <img
                    src={imagePreview}
                    alt="Product Preview"
                    draggable="false"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'center',
                    }}
                  />
                  {/* Clear button */}
                  {!uploadingImage && (
                    <button
                      type="button"
                      onClick={handleClearImage}
                      title="Remove image"
                      style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        background: 'rgba(15, 23, 42, 0.7)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '32px',
                        height: '32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        zIndex: 5,
                      }}
                    >
                      <XCircle style={{ width: '18px', height: '18px', color: '#fff' }} />
                    </button>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 py-8 text-slate-400">
                  <ImageIcon className="w-14 h-14 stroke-1" />
                  <span className="text-sm font-medium">No image selected for this product</span>
                </div>
              )}

              {uploadingImage && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(11, 30, 63, 0.75)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 10,
                  }}
                >
                  <div className="text-center text-white">
                    <Loader2 className="w-9 h-9 animate-spin mx-auto mb-2 text-gold" />
                    <span className="text-sm font-bold text-white">Uploading image to Supabase Storage...</span>
                  </div>
                </div>
              )}
            </div>

            {/* File picker row */}
            <div className="flex items-center gap-4 pt-1">
              <input
                type="file"
                id="product-image-file"
                ref={fileInputRef}
                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
              />
              <label
                htmlFor="product-image-file"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-royal text-gold font-bold text-xs rounded-xl hover:bg-royal-dark cursor-pointer transition-all shadow-sm shrink-0"
              >
                <Upload className="w-4 h-4" />
                <span>{selectedFile ? 'Change Image File' : 'Browse Local Image'}</span>
              </label>

              <div className="flex-1 min-w-0">
                {selectedFile ? (
                  <p className="text-xs text-emerald-700 font-bold truncate">
                    ✓ {selectedFile.name} ({(selectedFile.size / 1024).toFixed(0)} KB)
                  </p>
                ) : imagePreview ? (
                  <p className="text-xs text-slate-500 font-medium truncate">Active image linked in storage</p>
                ) : (
                  <p className="text-xs text-slate-400">Supported: PNG, JPG, WEBP, GIF &bull; Max 5MB</p>
                )}
              </div>
            </div>
          </div>

          {/* Product Name & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">Product Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-royal/20 focus:border-royal outline-none text-base"
                placeholder="e.g. Pure Desi Cow Ghee (500ml)"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">Department / Category</label>
              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-royal/20 focus:border-royal outline-none text-base bg-white"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Price & Stock */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">Price (&#8377;) *</label>
              <input
                type="number"
                step="0.01"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-royal/20 focus:border-royal outline-none text-base"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-2">Stock Inventory (Units)</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-royal/20 focus:border-royal outline-none text-base"
                placeholder="0"
              />
            </div>
          </div>

          {/* Nutrition Info (Optional) */}
          <div className="border-t border-slate-200/70 pt-5">
            <h4 className="text-sm font-bold text-slate-700 mb-3 tracking-wide">Nutritional Facts (Optional per 100g)</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Calories (kcal)</label>
                <input
                  type="number"
                  name="calories"
                  value={formData.calories}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Protein (g)</label>
                <input
                  type="number"
                  step="0.1"
                  name="protein"
                  value={formData.protein}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Carbs (g)</label>
                <input
                  type="number"
                  step="0.1"
                  name="carbs"
                  value={formData.carbs}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Fat (g)</label>
                <input
                  type="number"
                  step="0.1"
                  name="fat"
                  value={formData.fat}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                  placeholder="0"
                />
              </div>
            </div>
          </div>
          </div>

          {/* Buttons Footer */}
          <div className="flex justify-end items-center gap-4 p-6 bg-slate-50 border-t border-slate-200/80 shrink-0 relative z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-sm font-bold text-slate-600 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="flex items-center gap-2.5 px-8 py-3 text-sm font-bold text-royal-dark bg-gold hover:bg-yellow-400 disabled:opacity-50 rounded-xl transition-all shadow-md hover:shadow-lg cursor-pointer"
            >
              {(submitting || uploadingImage) && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{uploadingImage ? 'Uploading Image...' : submitting ? 'Saving...' : productToEdit ? 'Save Changes' : 'Publish Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
