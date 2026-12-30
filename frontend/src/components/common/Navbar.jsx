// src/components/common/Navbar.jsx
// Supermarket navigation bar with Krishna royal blue & gold branding, search, cart, and mobile menu

import React, { useState } from 'react';
import {
  ShoppingBag,
  Search,
  User,
  ShoppingCart,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  Layers,
  Package,
  Gift,
  Bot,
  Bell,
  Ticket,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar({
  onOpenAuthModal,
  onOpenCart,
  onOpenMyOrders = () => {},
  onOpenNotifications = () => {},
  unreadNotifCount = 0,
  cartCount = 0,
  searchQuery,
  onSearchChange,
  onNavigatePage,
}) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="navbar-header">
      {/* Top Divine Announcement Bar */}
      <div className="top-banner">
        <div className="container top-banner-content">
          <div className="top-banner-left">
            <span className="peacock-feather-badge">&#x1F99A;</span>
            <span>Sri Krishna Super Market &bull; Pure, Blessed &amp; Farm-Fresh Daily Groceries</span>
          </div>
          <div className="top-banner-right">
            <span>&#x1F4DE; Order Care: +91 98765 43210</span>
            <span className="timing-sep">|</span>
            <span>Store Open: 7:00 AM &ndash; 10:00 PM</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="navbar-main">
        <div className="container navbar-container">
          {/* Brand Logo & Name */}
          <a href="#" className="brand-logo" onClick={() => onNavigatePage && onNavigatePage('home')}>
            <div className="logo-image-wrap">
              <img
                src="/krishna-logo.png"
                alt="Sri Krishna Super Market Logo"
                className="brand-logo-img"
              />
            </div>
            <div className="brand-text">
              <span className="brand-title">Sri Krishna</span>
              <span className="brand-subtitle">SUPER MARKET</span>
            </div>
          </a>

          {/* Desktop Search Bar */}
          <div className="search-bar">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search vegetables, pure ghee, basmati, spices..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="search-input"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="clear-search-btn"
                title="Clear Search"
              >
                <X className="icon-xs" />
              </button>
            )}
          </div>

          {/* User actions: Cart, Auth, Mobile Toggle */}
          {/* User actions: Cart, Notifications, My Orders, Auth, Mobile Toggle */}
          <div className="navbar-actions">
            {isAuthenticated ? (
              <>
                {/* Store Notifications Bell */}
                <button
                  onClick={onOpenNotifications}
                  className="icon-action-btn notif-bell-btn relative"
                  title="Store Notifications"
                  aria-label="View Store Notifications"
                >
                  <Bell className="icon-sm text-gold" />
                  {unreadNotifCount > 0 && (
                    <span className="notif-badge-bubble animate-pulse">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>

                {/* My Orders & Pickup Passes Button */}
                <button
                  onClick={onOpenMyOrders}
                  className="btn btn-royal-outline my-orders-nav-btn"
                  title="View My Supermarket Orders & Pickup Passes"
                >
                  <Ticket className="icon-xs text-gold" />
                  <span className="hidden md:inline">My Orders</span>
                </button>

                {/* Direct Admin Portal Quick-Access for Store Managers */}
                {isAdmin && (
                  <button
                    onClick={() => onNavigatePage && onNavigatePage('admin-products')}
                    className="btn btn-gold admin-quick-nav-btn"
                    title="Open Supermarket Admin Portal & Store Orders"
                  >
                    <ShieldCheck className="icon-xs" />
                    <span className="hidden sm:inline">Admin Portal</span>
                  </button>
                )}

                <div className="user-profile-badge">
                  <div className="user-info">
                    <span className="user-name">{user?.name}</span>
                    {isAdmin && (
                      <span className="admin-tag">
                        <ShieldCheck className="icon-xs" /> Admin
                      </span>
                    )}
                  </div>
                  <button
                    onClick={logout}
                    className="icon-action-btn logout-btn"
                    title="Log out"
                  >
                    <LogOut className="icon-sm" />
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="btn btn-royal-outline signin-btn"
              >
                <User className="icon-sm" />
                <span>Sign In</span>
              </button>
            )}

            {/* Shopping Cart Button */}
            <button
              onClick={onOpenCart}
              className="btn btn-gold cart-btn"
              title="View Cart"
            >
              <ShoppingCart className="icon-sm" />
              <span className="cart-text">Cart</span>
              <span className="cart-count">{cartCount}</span>
            </button>

            {/* Mobile Menu Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="mobile-menu-btn"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="icon-md" /> : <Menu className="icon-md" />}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Links Bar (Desktop) */}
      <nav className="nav-links-strip">
        <div className="container nav-links-container">
          <ul className="nav-links-list">
            <li>
              <a href="#" className="nav-link active">Home</a>
            </li>
            <li>
              <button onClick={() => scrollToSection('categories')} className="nav-link-btn">
                <Layers className="icon-xs text-gold" />
                <span>Categories</span>
              </button>
            </li>
            <li>
              <button onClick={() => scrollToSection('products')} className="nav-link-btn">
                <Package className="icon-xs text-gold" />
                <span>Products</span>
              </button>
            </li>
            <li>
              <button onClick={() => scrollToSection('offers')} className="nav-link-btn">
                <Gift className="icon-xs text-gold" />
                <span>Festive Offers</span>
              </button>
            </li>
            <li>
              <button onClick={() => scrollToSection('ai-nutrition')} className="nav-link-btn nav-link-ai">
                <Bot className="icon-xs text-gold" />
                <span>AI Nutrition</span>
                <span className="nav-pill-new">New</span>
              </button>
            </li>
            {isAuthenticated && (
              <li>
                <button onClick={onOpenMyOrders} className="nav-link-btn">
                  <Ticket className="icon-xs text-gold" />
                  <span>My Orders</span>
                </button>
              </li>
            )}
            {isAdmin && (
              <li>
                <button
                  onClick={() => onNavigatePage && onNavigatePage('admin-products')}
                  className="nav-link-btn text-gold font-bold bg-gold/10 px-3 py-1 rounded-lg border border-gold/30 hover:bg-gold/20"
                >
                  <ShieldCheck className="icon-xs text-gold" />
                  <span>Admin Portal</span>
                </button>
              </li>
            )}
          </ul>

          <div className="nav-strip-right">
            <span className="free-delivery-tag">
              <Sparkles className="icon-xs text-gold" /> Free local delivery over &#8377;499
            </span>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <div className="mobile-search-wrap">
            <Search className="search-icon" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="mobile-search-input"
            />
          </div>

          <ul className="mobile-nav-list">
            <li>
              <a
                href="#"
                onClick={() => setMobileMenuOpen(false)}
                className="mobile-nav-item"
              >
                Home
              </a>
            </li>
            <li>
              <button
                onClick={() => scrollToSection('categories')}
                className="mobile-nav-item"
              >
                Categories
              </button>
            </li>
            <li>
              <button
                onClick={() => scrollToSection('products')}
                className="mobile-nav-item"
              >
                Products
              </button>
            </li>
            <li>
              <button
                onClick={() => scrollToSection('offers')}
                className="mobile-nav-item"
              >
                Festive Offers
              </button>
            </li>
            <li>
              <button
                onClick={() => scrollToSection('ai-nutrition')}
                className="mobile-nav-item"
              >
                AI Nutrition Assistant (Preview)
              </button>
            </li>
            {isAuthenticated && (
              <>
                <li>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenMyOrders();
                    }}
                    className="mobile-nav-item flex items-center gap-2 text-gold font-medium"
                  >
                    <Ticket className="icon-xs" />
                    <span>My Orders &amp; Pickup Passes</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenNotifications();
                    }}
                    className="mobile-nav-item flex items-center gap-2"
                  >
                    <Bell className="icon-xs text-gold" />
                    <span>Store Notifications {unreadNotifCount > 0 && `(${unreadNotifCount})`}</span>
                  </button>
                </li>
              </>
            )}
            {isAdmin && (
              <li>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigatePage && onNavigatePage('admin-products');
                  }}
                  className="mobile-nav-item text-gold font-bold flex items-center gap-2"
                >
                  <ShieldCheck className="icon-xs" />
                  <span>Admin Portal</span>
                </button>
              </li>
            )}
          </ul>

          <div className="mobile-drawer-footer">
            {isAuthenticated ? (
              <div className="mobile-user-row">
                <span>Signed in as <strong>{user?.name}</strong></span>
                <button onClick={logout} className="btn btn-outline btn-sm">
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuthModal();
                }}
                className="btn btn-gold btn-full"
              >
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
