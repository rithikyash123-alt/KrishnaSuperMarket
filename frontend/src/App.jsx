// src/App.jsx
// Main application layout, routing, cart management, checkout, order tracking, and notification state

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import BackendStatus from './components/BackendStatus';
import AuthModal from './components/AuthModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import MyOrdersModal from './components/MyOrdersModal';
import NotificationDrawer from './components/NotificationDrawer';
import HomePage from './pages/HomePage';
import AdminProductsPage from './pages/AdminProductsPage';
import notificationApi from './api/notificationApi';
import './App.css';

export default function App() {
  const { user, isAuthenticated } = useAuth();

  const [currentPage, setCurrentPage] = useState(() => {
    return window.location.hash === '#admin-products' ? 'admin-products' : 'home';
  });

  // Modals state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Search & Cart items
  const [searchQuery, setSearchQuery] = useState('');
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('sri_krishna_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Unread notifications count
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  // Sync cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('sri_krishna_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.warn('Failed to save cart to localStorage', e);
    }
  }, [cartItems]);

  // Handle Hash Navigation
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin-products') {
        setCurrentPage('admin-products');
      } else {
        setCurrentPage('home');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Poll for notifications when user is authenticated
  const fetchUnreadNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setUnreadNotifCount(0);
      return;
    }
    try {
      const data = await notificationApi.getMyNotifications();
      setUnreadNotifCount(data.unreadCount || 0);
    } catch (err) {
      // Silently catch polling errors
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchUnreadNotifications();
    const interval = setInterval(fetchUnreadNotifications, 8000);
    return () => clearInterval(interval);
  }, [fetchUnreadNotifications]);

  const navigateToPage = (pageName) => {
    if (pageName === 'admin-products') {
      window.location.hash = 'admin-products';
      setCurrentPage('admin-products');
    } else {
      window.location.hash = '';
      setCurrentPage('home');
    }
  };

  // Add product to shopping cart
  const handleAddToCart = (product) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.product.id === product.id);
      if (existing) {
        return prevItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevItems, { product, quantity: 1 }];
    });
  };

  // Update item quantity in shopping cart
  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.product.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  // Remove item from shopping cart
  const handleRemoveItem = (productId) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.product.id !== productId)
    );
  };

  // Checkout flow: If authenticated -> Open Checkout Modal with payment selection & in-store pickup
  // If unauthenticated -> Open Auth Modal
  const handleCheckout = () => {
    setIsCartOpen(false);
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
    } else {
      setIsCheckoutModalOpen(true);
    }
  };

  // Order placed successfully: clear cart & refresh notifications
  const handleOrderSuccess = (createdOrder) => {
    setCartItems([]);
    fetchUnreadNotifications();
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="app-layout">
      {/* Backend Connectivity Status Pill */}
      <BackendStatus />

      {/* Store Navigation Bar */}
      <Navbar
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        unreadNotifCount={unreadNotifCount}
        cartCount={totalCartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigatePage={navigateToPage}
      />

      {/* Main Content Area */}
      <div className="main-viewport">
        {currentPage === 'admin-products' ? (
          <AdminProductsPage onNavigateHome={() => navigateToPage('home')} />
        ) : (
          <HomePage
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onAddToCart={handleAddToCart}
          />
        )}
      </div>

      {/* Store Footer */}
      <Footer />

      {/* Slide-over Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      {/* In-Store Pickup Checkout & Confirmation Modal */}
      <CheckoutModal
        isOpen={isCheckoutModalOpen}
        onClose={() => setIsCheckoutModalOpen(false)}
        cartItems={cartItems}
        onOrderSuccess={handleOrderSuccess}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
      />

      {/* Customer My Orders & Pickup Passes Modal */}
      <MyOrdersModal
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
      />

      {/* Store Notifications Drawer */}
      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onOpenMyOrders={() => setIsMyOrdersOpen(true)}
      />

      {/* Customer Login / Registration Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}
