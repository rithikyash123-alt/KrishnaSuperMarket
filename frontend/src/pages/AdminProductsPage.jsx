// src/pages/AdminProductsPage.jsx
// Dedicated Admin Products Management Page for Sri Krishna Super Market

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Package,
  Search,
  AlertCircle,
  CheckCircle,
  ShieldAlert,
  ArrowLeft,
  Sparkles,
  Loader2,
  Image as ImageIcon,
  X,
  Store,
  Ticket,
} from 'lucide-react';
import productApi from '../api/productApi';
import categoryApi from '../api/categoryApi';
import AdminProductModal from '../components/AdminProductModal';
import AdminOrdersTab from '../components/AdminOrdersTab';
import { useAuth } from '../context/AuthContext';

export default function AdminProductsPage({ onNavigateHome = () => {} }) {
  const { user, isAdmin, isAuthenticated } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Top Admin View Tabs: 'orders' | 'products'
  const [activeAdminTab, setActiveAdminTab] = useState('orders');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState(null);

  // Delete Confirmation State
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCatalogData = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError('');
    try {
      const [productsData, categoriesData] = await Promise.all([
        productApi.getAll(),
        categoryApi.getAll(),
      ]);
      setProducts(productsData || []);
      setCategories(categoriesData || []);
    } catch (err) {
      console.error('Failed to load admin products:', err);
      setError(err.message || 'Failed to load product catalog.');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogData(true);
  }, []);

  const handleOpenAddModal = () => {
    setProductToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setProductToEdit(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setProductToEdit(null);
  };

  const handleProductSaved = (successMsg) => {
    const msg = typeof successMsg === 'string' && successMsg
      ? successMsg
      : (productToEdit ? 'Product updated successfully!' : 'Product added successfully!');
    setActionSuccess(msg);
    setIsModalOpen(false);
    setProductToEdit(null);
    fetchCatalogData(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id) => {
    try {
      setDeleting(true);
      await productApi.delete(id);
      setActionSuccess('Product deleted successfully.');
      setProductToDelete(null);
      fetchCatalogData();
      setTimeout(() => setActionSuccess(''), 3000);
    } catch (err) {
      console.error('Failed to delete product:', err);
      setError(err.message || 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  // Filter products by category & search
  const filteredProducts = products.filter((p) => {
    const matchesSearch = !searchQuery.trim() || p.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
    const matchesCat = !selectedCategory || String(p.categoryId) === String(selectedCategory);
    return matchesSearch && matchesCat;
  });

  // Access check
  if (!isAuthenticated || !isAdmin) {
    return (
      <div className="container py-12 max-w-xl mx-auto text-center my-12">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-gold/30">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-royal mb-2">Admin Access Required</h2>
          <p className="text-gray-600 mb-6">
            You must be logged in as an <strong>ADMIN</strong> user (role: ADMIN) to access the Product Management portal.
          </p>
          <button
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-royal text-gold font-semibold rounded-xl hover:bg-royal-dark transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Store
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-products-page bg-gray-50 min-h-screen pb-16">
      {/* Top Header */}
      <div className="admin-top-header">
        <div className="admin-header-container">
          <div className="admin-header-main-row">
            <div>
              <button
                onClick={onNavigateHome}
                className="admin-back-btn"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Supermarket Store
              </button>
              <h1 className="admin-page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <img
                  src="/krishna-logo.png"
                  alt="Sri Krishna Super Market Logo"
                  style={{ width: '42px', height: '42px', borderRadius: '10px', border: '1.5px solid #f59e0b', objectFit: 'cover', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                />
                <span>Sri Krishna Super Market</span>
                <span className="admin-portal-badge">
                  Executive Admin Portal
                </span>
              </h1>
              <p className="admin-page-subtitle">
                Supermarket management console to process store pickup orders, verify customer token coupons, and organize product inventory.
              </p>
            </div>

            {activeAdminTab === 'products' && (
              <button
                onClick={handleOpenAddModal}
                className="admin-btn-add-product"
              >
                <Plus className="w-5 h-5 stroke-[2.5]" />
                <span>Add New Product</span>
              </button>
            )}
          </div>

          {/* Admin Navigation Tabs */}
          <div className="admin-nav-tabs-bar">
            <button
              onClick={() => setActiveAdminTab('orders')}
              className={`admin-nav-tab-btn ${activeAdminTab === 'orders' ? 'active' : ''}`}
            >
              <Store className="w-5 h-5" />
              <span>Store Orders &amp; Pickup Counter</span>
            </button>

            <button
              onClick={() => setActiveAdminTab('products')}
              className={`admin-nav-tab-btn ${activeAdminTab === 'products' ? 'active' : ''}`}
            >
              <Package className="w-5 h-5" />
              <span>Products &amp; Inventory</span>
            </button>
          </div>
        </div>
      </div>

      <div className="admin-page-body">
        {activeAdminTab === 'orders' ? (
          <AdminOrdersTab />
        ) : (
          <>
            {/* Alerts */}
            {actionSuccess && (
              <div className="admin-alert-banner success">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <CheckCircle className="w-6 h-6 shrink-0" />
                  <span>{actionSuccess}</span>
                </div>
                <button
                  onClick={() => setActionSuccess('')}
                  className="alert-close-btn"
                  title="Dismiss"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {error && (
              <div className="admin-alert-banner error">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <AlertCircle className="w-6 h-6 shrink-0" />
                  <span>{error}</span>
                </div>
                <button
                  onClick={() => setError('')}
                  className="alert-close-btn"
                  title="Dismiss"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Filter Controls Bar - Spacious & Crisp */}
            <div className="admin-filter-card">
              <div className="admin-search-wrapper">
                <Search />
                <input
                  type="text"
                  placeholder="Search products by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="admin-filter-search-input"
                />
              </div>

              <div className="admin-filter-right">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="admin-category-select"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <span className="admin-count-badge">
                  {filteredProducts.length} items found
                </span>
              </div>
            </div>

            {/* Products Table - Airy, Clean, High Legibility */}
            {loading ? (
              <div className="admin-table-card" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
                <Loader2 className="w-10 h-10 animate-spin text-royal" style={{ margin: '0 auto 1rem auto' }} />
                <p style={{ color: '#64748b', fontWeight: 600, fontSize: '1rem' }}>Loading product catalog...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="admin-table-card" style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '500px', margin: '2rem auto' }}>
                <Package className="w-14 h-14" style={{ margin: '0 auto 1rem auto', color: '#94a3b8' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.5rem' }}>No Products Found</h3>
                <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                  {searchQuery || selectedCategory
                    ? 'No items matched your search or category filter.'
                    : 'No products exist in your PostgreSQL database yet.'}
                </p>
                <button
                  onClick={handleOpenAddModal}
                  className="admin-btn-add-product"
                  style={{ margin: '0 auto' }}
                >
                  <Plus className="w-4 h-4" /> Add First Product
                </button>
              </div>
            ) : (
              <div className="admin-table-card">
                <div className="admin-table-scroll">
                  <table className="admin-products-table">
                    <thead>
                      <tr>
                        <th className="admin-th" style={{ width: '90px' }}>Image</th>
                        <th className="admin-th">Product Details</th>
                        <th className="admin-th">Category</th>
                        <th className="admin-th">Price</th>
                        <th className="admin-th">Stock Status</th>
                        <th className="admin-th" style={{ textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="admin-tr">
                          {/* Image Thumbnail - Guaranteed 100% visible & never zoomed */}
                          <td className="admin-td" style={{ width: '90px', minWidth: '90px' }}>
                            <div className="admin-thumb-box">
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="admin-thumb-img"
                                  style={{
                                    width: '100%',
                                    height: '100%',
                                    maxWidth: '100%',
                                    maxHeight: '100%',
                                    objectFit: 'contain',
                                    objectPosition: 'center',
                                    display: 'block',
                                  }}
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
                                  }}
                                />
                              ) : null}
                              <div
                                style={{
                                  display: product.image ? 'none' : 'flex',
                                }}
                                className="admin-thumb-placeholder"
                              >
                                <ImageIcon className="w-7 h-7" />
                              </div>
                            </div>
                          </td>

                          {/* Product Details */}
                          <td className="admin-td">
                            <span className="admin-product-name">
                              {product.name}
                            </span>
                            {product.calories && (
                              <span className="admin-product-nutrition">
                                {product.calories} kcal &bull; {product.protein || 0}g protein &bull; {product.carbs || 0}g carbs
                              </span>
                            )}
                          </td>

                          {/* Category */}
                          <td className="admin-td">
                            {product.category ? (
                              <span className="admin-category-badge">
                                {product.category.name}
                              </span>
                            ) : (
                              <span style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: '0.82rem' }}>Uncategorized</span>
                            )}
                          </td>

                          {/* Price */}
                          <td className="admin-td">
                            <span className="admin-price-cell">
                              &#8377;{Number(product.price).toFixed(2)}
                            </span>
                          </td>

                          {/* Stock */}
                          <td className="admin-td">
                            <span
                              className={`admin-stock-badge ${
                                product.stock > 0 ? 'in-stock' : 'out-of-stock'
                              }`}
                            >
                              {product.stock > 0 ? `${product.stock} units available` : 'Out of Stock'}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="admin-td" style={{ textAlign: 'right' }}>
                            <div className="admin-actions-cell">
                              <button
                                onClick={() => handleOpenEditModal(product)}
                                className="admin-btn-edit"
                                title="Edit Product Details & Image"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>

                              <button
                                onClick={() => setProductToDelete(product)}
                                className="admin-btn-delete"
                                title="Delete Product"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Admin Product Create / Edit Modal */}
      <AdminProductModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        productToEdit={productToEdit}
        onProductSaved={handleProductSaved}
        categories={categories}
      />

      {/* Delete Confirmation Dialog */}
      {productToDelete && (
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
            padding: '1.5rem',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '22px',
              padding: '2rem',
              maxWidth: '460px',
              width: '100%',
              boxShadow: '0 25px 60px -12px rgba(10, 24, 48, 0.4)',
              border: '1.5px solid #e2e8f0',
            }}
          >
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', marginBottom: '0.65rem' }}>
              Confirm Delete Product
            </h3>
            <p style={{ fontSize: '0.92rem', color: '#475569', marginBottom: '1.75rem', lineHeight: 1.5 }}>
              Are you sure you want to delete <strong>"{productToDelete.name}"</strong>? This will permanently remove it from the catalog.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem' }}>
              <button
                onClick={() => setProductToDelete(null)}
                disabled={deleting}
                style={{
                  padding: '0.65rem 1.35rem',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: '#475569',
                  backgroundColor: '#f1f5f9',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteProduct(productToDelete.id)}
                disabled={deleting}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.65rem 1.35rem',
                  fontSize: '0.9rem',
                  fontWeight: 700,
                  color: '#ffffff',
                  backgroundColor: '#dc2626',
                  border: 'none',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.25)',
                }}
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{deleting ? 'Deleting...' : 'Delete Product'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
