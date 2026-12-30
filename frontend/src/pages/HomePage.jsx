// src/pages/HomePage.jsx
// Complete Sri Krishna Super Market homepage assembling all required sections

import React, { useState, useEffect } from 'react';
import {
  Layers,
  Package,
  Search,
  ShoppingCart,
  CheckCircle,
  AlertCircle,
  X,
  Flame,
  Dumbbell,
  Sparkles,
} from 'lucide-react';
import HeroSection from '../components/HeroSection';
import OffersSection from '../components/OffersSection';
import WhyChooseUs from '../components/WhyChooseUs';
import AiNutritionTeaser from '../components/AiNutritionTeaser';
import categoryApi from '../api/categoryApi';
import productApi from '../api/productApi';

export default function HomePage({
  searchQuery = '',
  setSearchQuery = () => {},
  onAddToCart = () => {},
}) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [productError, setProductError] = useState(null);
  const [addedNotice, setAddedNotice] = useState(null);

  // Load real categories from PostgreSQL via Express backend
  useEffect(() => {
    async function fetchCategories() {
      setLoadingCategories(true);
      try {
        const data = await categoryApi.getAll();
        setCategories(data || []);
      } catch (err) {
        console.error('Failed to load categories:', err.message);
      } finally {
        setLoadingCategories(false);
      }
    }

    fetchCategories();
  }, []);

  // Fetch real products from PostgreSQL whenever selected category or search query changes
  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(async () => {
      setLoadingProducts(true);
      setProductError(null);

      try {
        const params = {};
        if (selectedCategory) params.categoryId = selectedCategory;
        if (searchQuery.trim()) params.search = searchQuery.trim();

        const data = await productApi.getAll(params);
        if (isMounted) {
          setProducts(data || []);
        }
      } catch (err) {
        if (isMounted) {
          setProductError('Unable to connect to product catalog. Please ensure the backend is running.');
        }
      } finally {
        if (isMounted) {
          setLoadingProducts(false);
        }
      }
    }, 200); // 200ms debounce for search input

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [selectedCategory, searchQuery]);

  const handleAddToCartClick = (product) => {
    onAddToCart(product);
    setAddedNotice(`Added "${product.name}" to your basket!`);
    setTimeout(() => {
      setAddedNotice(null);
    }, 2500);
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="homepage-wrapper">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* Quick Toast Notice when product is added to cart */}
      {addedNotice && (
        <div className="cart-toast-notification">
          <CheckCircle className="icon-sm text-gold" />
          <span>{addedNotice}</span>
        </div>
      )}

      {/* 2. Prominent Search Bar & Category Filter Strip */}
      <div id="categories" className="catalog-navigation-bar">
        <div className="container">
          {/* Dedicated Search Banner */}
          <div className="catalog-search-card">
            <div className="search-header-text">
              <h3>Search Supermarket Catalog</h3>
              <p>Find pure cooking oils, organic vegetables, pulses, and festival staples in real-time.</p>
            </div>

            <div className="prominent-search-box">
              <Search className="search-box-icon" />
              <input
                type="text"
                placeholder="Search products by name (e.g. Milk, Rice, Ghee, Dal, Spices)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="prominent-search-input"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="clear-search-btn"
                  title="Clear Search"
                >
                  <X className="icon-xs" />
                </button>
              )}
            </div>

            {searchQuery && (
              <div className="search-active-pill">
                <span>Filtering by keyword: <strong>"{searchQuery}"</strong></span>
                <button onClick={() => setSearchQuery('')} className="btn-link">Clear</button>
              </div>
            )}
          </div>

          {/* Categories Pill Navigation */}
          <div className="categories-filter-wrapper">
            <div className="categories-header-row">
              <div className="categories-label">
                <Layers className="icon-xs text-gold" />
                <span>Shop by Category:</span>
              </div>
              <span className="categories-count-text">
                {categories.length} {categories.length === 1 ? 'Category' : 'Categories'} Available
              </span>
            </div>

            <div className="categories-scroll-list">
              <button
                className={`category-chip ${selectedCategory === null ? 'active' : ''}`}
                onClick={() => setSelectedCategory(null)}
              >
                All Products
              </button>

              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`category-chip ${selectedCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  <span>{cat.name}</span>
                  {cat._count?.products !== undefined && (
                    <span className="chip-badge">{cat._count.products}</span>
                  )}
                </button>
              ))}
            </div>

            {categories.length === 0 && !loadingCategories && (
              <div className="empty-categories-note">
                <p>No categories found in PostgreSQL database yet. Categories created via backend API will appear here.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Featured Products Grid */}
      <section id="products" className="products-showcase-section">
        <div className="container">
          <div className="section-title-between">
            <div>
              <div className="section-badge-gold">
                <Sparkles className="icon-xs text-gold" />
                <span>Real-Time Catalog</span>
              </div>
              <h2 className="section-heading-lg">Featured Supermarket Products</h2>
              <p className="section-subheading">
                Directly synchronized with your PostgreSQL database. Clean, certified, and ready for your kitchen.
              </p>
            </div>

            <div className="products-count-badge">
              <span>Showing <strong>{products.length}</strong> items</span>
            </div>
          </div>

          {/* Loading State */}
          {loadingProducts ? (
            <div className="products-loading-container">
              <div className="royal-spinner"></div>
              <p>Fetching real product catalog from PostgreSQL database...</p>
            </div>
          ) : productError ? (
            <div className="alert-box alert-error">
              <AlertCircle className="icon-sm" />
              <span>{productError}</span>
            </div>
          ) : products.length === 0 ? (
            /* Clean Empty State without Fake Products */
            <div className="empty-products-card">
              <div className="empty-icon-circle">
                <Package className="empty-pkg-icon text-gold" />
              </div>
              <h3>No Products Found in Database</h3>
              <p>
                {searchQuery
                  ? `No items matched your search query "${searchQuery}". Try searching for another product name.`
                  : 'Your PostgreSQL database is connected, but the "Product" table currently has 0 items.'}
              </p>
              <div className="empty-guide-box">
                <strong>How to add real products:</strong>
                <p>
                  Use your Admin API endpoint <code>POST /api/products</code> (or run database seed commands). 
                  Any product added to the database will automatically appear here with exact prices and stock.
                </p>
              </div>
            </div>
          ) : (
            /* Real Products Grid */
            <div className="products-grid">
              {products.map((product) => (
                <div key={product.id} className="product-card">
                  <div className="product-card-media">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="product-img"
                        loading="lazy"
                      />
                    ) : (
                      <div className="product-placeholder-visual">
                        <Package className="icon-lg text-royal" />
                        <span className="placeholder-sub">Sri Krishna Certified</span>
                      </div>
                    )}

                    {product.category && (
                      <span className="product-card-category-tag">
                        {product.category.name}
                      </span>
                    )}
                  </div>

                  <div className="product-card-info">
                    <h3 className="product-title">{product.name}</h3>

                    {/* Nutrition Hint Pill if nutritional data is present */}
                    {(product.calories || product.protein) && (
                      <div className="nutrition-hint-pill">
                        {product.calories && (
                          <span>
                            <Flame className="icon-xxs text-gold" /> {product.calories} kcal
                          </span>
                        )}
                        {product.protein && (
                          <span>
                            <Dumbbell className="icon-xxs text-royal" /> {product.protein}g protein
                          </span>
                        )}
                      </div>
                    )}

                    <div className="product-pricing-row">
                      <div className="price-block">
                        <span className="currency-symbol">&#8377;</span>
                        <span className="price-amount">{product.price.toFixed(2)}</span>
                      </div>

                      <span
                        className={`stock-badge ${
                          product.stock > 0 ? 'stock-in' : 'stock-out'
                        }`}
                      >
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </span>
                    </div>

                    <button
                      onClick={() => handleAddToCartClick(product)}
                      disabled={product.stock <= 0}
                      className="btn btn-gold btn-add-cart"
                    >
                      <ShoppingCart className="icon-xs" />
                      <span>{product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Special & Festive Offers Section */}
      <OffersSection onShopNow={() => scrollToSection('products')} />

      {/* 5. Why Choose Us Section */}
      <WhyChooseUs />

      {/* 6. AI Nutrition Assistant Teaser Section */}
      <AiNutritionTeaser />
    </main>
  );
}
