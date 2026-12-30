// src/components/CartDrawer.jsx
// Slide-over cart drawer allowing customers to review selected items, change quantities, and view cart totals

import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) {
  if (!isOpen) return null;

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="cart-drawer-overlay" onClick={onClose}>
      <div className="cart-drawer-card" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="cart-drawer-header">
          <div className="cart-header-title">
            <ShoppingBag className="icon-sm text-gold" />
            <h3>Your Shopping Basket</h3>
            <span className="cart-badge-count">({cartItems.length})</span>
          </div>
          <button onClick={onClose} className="drawer-close-btn" title="Close Cart">
            <X className="icon-sm" />
          </button>
        </div>

        {/* Drawer Body: Item List */}
        <div className="cart-drawer-body">
          {cartItems.length === 0 ? (
            <div className="empty-cart-view">
              <div className="empty-cart-icon-circle">
                <ShoppingBag className="icon-lg text-slate" />
              </div>
              <h4>Your basket is currently empty</h4>
              <p>Explore our fresh produce and everyday supermarket staples to fill your basket.</p>
              <button onClick={onClose} className="btn btn-royal btn-sm">
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {cartItems.map((item) => (
                <div key={item.product.id} className="cart-item-row">
                  <div className="cart-item-img-wrap">
                    {item.product.image ? (
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="cart-item-img"
                      />
                    ) : (
                      <div className="cart-item-placeholder-img">
                        <ShoppingBag className="icon-xs" />
                      </div>
                    )}
                  </div>

                  <div className="cart-item-details">
                    <h5 className="cart-item-name">{item.product.name}</h5>
                    <span className="cart-item-price">
                      &#8377;{item.product.price.toFixed(2)}
                    </span>

                    <div className="cart-qty-controls">
                      <button
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                        className="qty-btn"
                        title="Decrease"
                      >
                        <Minus className="icon-xs" />
                      </button>
                      <span className="qty-number">{item.quantity}</span>
                      <button
                        onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                        className="qty-btn"
                        disabled={item.quantity >= item.product.stock}
                        title="Increase"
                      >
                        <Plus className="icon-xs" />
                      </button>
                    </div>
                  </div>

                  <div className="cart-item-end">
                    <span className="cart-item-subtotal">
                      &#8377;{(item.product.price * item.quantity).toFixed(2)}
                    </span>
                    <button
                      onClick={() => onRemoveItem(item.product.id)}
                      className="cart-delete-btn"
                      title="Remove item"
                    >
                      <Trash2 className="icon-xs" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {cartItems.length > 0 && (
          <div className="cart-drawer-footer">
            <div className="cart-summary-line">
              <span>Items Total:</span>
              <span>&#8377;{totalAmount.toFixed(2)}</span>
            </div>
            <div className="cart-summary-line delivery-line">
              <span>Delivery Fee:</span>
              <span className="text-gold">Free (Store Special)</span>
            </div>
            <div className="cart-summary-total">
              <span>Total Payable:</span>
              <span className="total-gold-price">&#8377;{totalAmount.toFixed(2)}</span>
            </div>

            <button onClick={onCheckout} className="btn btn-gold checkout-btn">
              <span>Proceed to Checkout</span>
              <ArrowRight className="icon-xs" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
