// src/components/CheckoutModal.jsx
// Checkout and Order Confirmation modal with Payment Method selection,
// allotted Order Number, and secure In-Store Pickup Token coupon pass.

import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  ShoppingBag,
  CreditCard,
  Banknote,
  Building2,
  Store,
  Clock,
  Ticket,
  Copy,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  PackageCheck,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import orderApi from '../api/orderApi';

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems = [],
  onOrderSuccess = () => {},
  onOpenMyOrders = () => {},
}) {
  const { user, isAuthenticated } = useAuth();

  // Phase: 'CHECKOUT' | 'CONFIRMED'
  const [phase, setPhase] = useState('CHECKOUT');
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY'); // 'NET_BANKING' or 'CASH_ON_DELIVERY'
  const [selectedBank, setSelectedBank] = useState('SBI');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Confirmed Order result data
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [copiedToken, setCopiedToken] = useState(false);

  if (!isOpen) return null;

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const popularBanks = [
    { code: 'SBI', name: 'State Bank of India' },
    { code: 'HDFC', name: 'HDFC Bank' },
    { code: 'ICICI', name: 'ICICI Bank' },
    { code: 'AXIS', name: 'Axis Bank' },
    { code: 'KOTAK', name: 'Kotak Mahindra Bank' },
    { code: 'PNB', name: 'Punjab National Bank' },
  ];

  // Submit order to backend
  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      setErrorMessage('Your basket is empty. Please add items first.');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');

    try {
      const orderPayload = {
        items: cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        paymentMethod: paymentMethod,
        notes: notes.trim(),
      };

      const response = await orderApi.createOrder(orderPayload);
      const createdOrder = response.order;

      setConfirmedOrder(createdOrder);
      setPhase('CONFIRMED');

      // Clear shopping cart in parent
      onOrderSuccess(createdOrder);
    } catch (error) {
      console.error('Failed to place order:', error);
      setErrorMessage(
        error.message || 'Failed to place your order. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyPickupToken = () => {
    if (confirmedOrder?.pickupToken) {
      navigator.clipboard.writeText(confirmedOrder.pickupToken);
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2500);
    }
  };

  const handleModalClose = () => {
    setPhase('CHECKOUT');
    setConfirmedOrder(null);
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="cart-drawer-overlay checkout-modal-backdrop" onClick={handleModalClose}>
      <div
        className="checkout-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="checkout-modal-header">
          <div className="checkout-header-title">
            {phase === 'CHECKOUT' ? (
              <>
                <Store className="icon-sm text-gold" />
                <div>
                  <h3 className="modal-heading">Supermarket In-Store Pickup Checkout</h3>
                  <p className="modal-subheading">
                    Sri Krishna Super Market &bull; Express Store Collection
                  </p>
                </div>
              </>
            ) : (
              <>
                <CheckCircle2 className="icon-sm text-emerald-400" />
                <div>
                  <h3 className="modal-heading">Order Placed &amp; Confirmed!</h3>
                  <p className="modal-subheading">
                    Assigned Order #{confirmedOrder?.orderNumber}
                  </p>
                </div>
              </>
            )}
          </div>
          <button
            onClick={handleModalClose}
            className="drawer-close-btn"
            title="Close window"
          >
            <X className="icon-sm" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="checkout-modal-body">
          {errorMessage && (
            <div className="checkout-alert-error">
              <AlertCircle className="icon-xs" />
              <span>{errorMessage}</span>
            </div>
          )}

          {phase === 'CHECKOUT' ? (
            /* STEP 1: PAYMENT METHOD & REVIEW */
            <form onSubmit={handlePlaceOrder} className="checkout-form-container">
              {/* Pickup Location & Timings Badge */}
              <div className="pickup-store-banner">
                <div className="store-banner-icon-box">
                  <Store className="icon-md text-gold" />
                </div>
                <div className="store-banner-info">
                  <h5 className="store-banner-name">Sri Krishna Super Market Pickup Counter</h5>
                  <p className="store-banner-address">
                    Main Bazaar Road, Counter #3 (Express Pickup)
                  </p>
                  <div className="store-banner-time">
                    <Clock className="icon-xs text-gold" />
                    <span>Store Hours: 7:00 AM &ndash; 10:00 PM Daily</span>
                  </div>
                </div>
              </div>

              {/* Customer Contact */}
              <div className="checkout-section">
                <h4 className="checkout-section-title">Customer Details</h4>
                <div className="customer-info-pill">
                  <span className="customer-name font-semibold">{user?.name}</span>
                  <span className="customer-email text-slate-300">({user?.email})</span>
                </div>
              </div>

              {/* Items in Order summary */}
              <div className="checkout-section">
                <div className="checkout-section-header">
                  <h4 className="checkout-section-title">Items in Your Basket ({cartItems.length})</h4>
                  <span className="text-xs text-slate-400">Readied upon order placement</span>
                </div>
                <div className="checkout-items-preview">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="checkout-item-chip">
                      <div className="checkout-item-left">
                        <span className="checkout-item-qty">{item.quantity}x</span>
                        <span className="checkout-item-name">{item.product.name}</span>
                      </div>
                      <span className="checkout-item-price">
                        &#8377;{(item.product.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Method Confirmation Selection */}
              <div className="checkout-section">
                <h4 className="checkout-section-title">
                  Select Payment Method <span className="text-gold">*</span>
                </h4>
                <p className="checkout-helper-text">
                  Please choose how you would like to settle your order payment.
                </p>

                <div className="payment-options-grid">
                  {/* Option 1: Cash on Delivery / Pay at Shop */}
                  <label
                    className={`payment-option-card ${
                      paymentMethod === 'CASH_ON_DELIVERY' ? 'active' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="CASH_ON_DELIVERY"
                      checked={paymentMethod === 'CASH_ON_DELIVERY'}
                      onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                      className="payment-radio"
                    />
                    <div className="payment-card-content">
                      <div className="payment-icon-wrap bg-amber-500/10 text-amber-400">
                        <Banknote className="icon-sm" />
                      </div>
                      <div className="payment-texts">
                        <span className="payment-title">Cash on Delivery / Pay at Shop</span>
                        <span className="payment-desc">
                          Pay cash or UPI at the store express counter when you collect your readied items.
                        </span>
                      </div>
                    </div>
                  </label>

                  {/* Option 2: Net Banking */}
                  <label
                    className={`payment-option-card ${
                      paymentMethod === 'NET_BANKING' ? 'active' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="NET_BANKING"
                      checked={paymentMethod === 'NET_BANKING'}
                      onChange={() => setPaymentMethod('NET_BANKING')}
                      className="payment-radio"
                    />
                    <div className="payment-card-content">
                      <div className="payment-icon-wrap bg-blue-500/10 text-blue-400">
                        <Building2 className="icon-sm" />
                      </div>
                      <div className="payment-texts">
                        <span className="payment-title">Net Banking</span>
                        <span className="payment-desc">
                          Instant online payment via all major Indian banks &amp; retail internet banking.
                        </span>
                      </div>
                    </div>
                  </label>
                </div>

                {/* Net Banking Bank Selector Sub-view */}
                {paymentMethod === 'NET_BANKING' && (
                  <div className="netbanking-bank-selector">
                    <label className="input-label">Select Your Bank:</label>
                    <div className="banks-pill-grid">
                      {popularBanks.map((bank) => (
                        <button
                          key={bank.code}
                          type="button"
                          onClick={() => setSelectedBank(bank.code)}
                          className={`bank-pill-btn ${
                            selectedBank === bank.code ? 'selected' : ''
                          }`}
                        >
                          <Building2 className="icon-xs" />
                          <span>{bank.name}</span>
                        </button>
                      ))}
                    </div>
                    <div className="netbanking-security-note">
                      <ShieldCheck className="icon-xs text-emerald-400" />
                      <span>
                        Simulated secure 256-bit SSL encrypted Net Banking gateway for {selectedBank}.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Special Instructions (optional) */}
              <div className="checkout-section">
                <label className="input-label" htmlFor="orderNotes">
                  Special Notes for Store Packager (Optional):
                </label>
                <input
                  id="orderNotes"
                  type="text"
                  placeholder="e.g., Please pack fresh green spinach, eco-friendly bag"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-control"
                />
              </div>

              {/* Price Calculation Card */}
              <div className="checkout-bill-card">
                <div className="bill-line">
                  <span>Cart Items Total ({cartItems.reduce((acc, i) => acc + i.quantity, 0)} items):</span>
                  <span>&#8377;{totalAmount.toFixed(2)}</span>
                </div>
                <div className="bill-line">
                  <span>Store Packing &amp; Reservation:</span>
                  <span className="text-emerald-400 font-semibold">FREE</span>
                </div>
                <div className="bill-total-line">
                  <span>Total Amount to Pay:</span>
                  <span className="bill-grand-price">&#8377;{totalAmount.toFixed(2)}</span>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-gold checkout-submit-btn"
              >
                {submitting ? (
                  <>
                    <Loader2 className="icon-sm animate-spin" />
                    <span>Confirming Order with Store...</span>
                  </>
                ) : (
                  <>
                    <PackageCheck className="icon-sm" />
                    <span>Confirm &amp; Place Order (&#8377;{totalAmount.toFixed(2)})</span>
                    <ArrowRight className="icon-xs" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* STEP 2: ORDER CONFIRMED WINDOW */
            <div className="order-confirmed-view">
              {/* Success Badge */}
              <div className="confirmed-hero">
                <div className="confirmed-icon-circle">
                  <CheckCircle2 className="icon-xl text-emerald-400 animate-bounce" />
                </div>
                <span className="confirmed-badge-pill">
                  <Sparkles className="icon-xs text-gold" /> Order Stored in Supermarket Queue
                </span>
                <h3 className="confirmed-title">Order Successfully Confirmed!</h3>
                <p className="confirmed-subtitle">
                  Your order has been allotted and transferred to the Sri Krishna Super Market staff for gathering &amp; packaging.
                </p>
              </div>

              {/* Allotted Order Number & Coupon / Token Card */}
              <div className="order-pass-card">
                <div className="order-pass-header">
                  <div className="pass-header-left">
                    <span className="pass-tag">OFFICIAL STORE PICKUP PASS</span>
                    <h4 className="pass-order-num">Order #{confirmedOrder?.orderNumber}</h4>
                  </div>
                  <div className="pass-header-right">
                    <span className="status-pill status-placed">
                      {confirmedOrder?.status}
                    </span>
                  </div>
                </div>

                {/* Perforated Coupon Line */}
                <div className="pass-perforated-divider">
                  <div className="perforated-notch-left"></div>
                  <div className="perforated-dashes"></div>
                  <div className="perforated-notch-right"></div>
                </div>

                {/* Pickup Token Card */}
                <div className="pickup-token-showcase">
                  <div className="token-meta-title">
                    <Ticket className="icon-sm text-gold" />
                    <span>CUSTOMER IN-STORE PICKUP TOKEN / COUPON</span>
                  </div>
                  <div className="token-display-box">
                    <span className="token-code-text">{confirmedOrder?.pickupToken}</span>
                    <button
                      type="button"
                      onClick={copyPickupToken}
                      className="copy-token-btn"
                      title="Copy Token to clipboard"
                    >
                      {copiedToken ? (
                        <>
                          <Check className="icon-xs text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="icon-xs" />
                          <span>Copy Token</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="token-instructions">
                    &#x26A0;&#xFE0F; <strong>Crucial:</strong> When you arrive at the store, present this
                    Pickup Token (<strong>{confirmedOrder?.pickupToken}</strong>) at the counter. The manager will verify it to complete your delivery.
                  </p>
                </div>

                {/* Payment Method Info */}
                <div className="pass-details-grid">
                  <div className="pass-detail-col">
                    <span className="pass-detail-label">Payment Method</span>
                    <span className="pass-detail-val text-gold font-bold">
                      {confirmedOrder?.paymentMethod === 'NET_BANKING'
                        ? 'Net Banking (Online Paid)'
                        : 'Cash on Delivery (Pay at Shop)'}
                    </span>
                  </div>
                  <div className="pass-detail-col">
                    <span className="pass-detail-label">Total Amount</span>
                    <span className="pass-detail-val font-bold">
                      &#8377;{confirmedOrder?.total?.toFixed(2)}
                    </span>
                  </div>
                  <div className="pass-detail-col">
                    <span className="pass-detail-label">Pickup Location</span>
                    <span className="pass-detail-val">
                      Sri Krishna Supermarket &bull; Express Counter
                    </span>
                  </div>
                </div>
              </div>

              {/* Items Stored in Order List */}
              <div className="confirmed-items-section">
                <h5 className="confirmed-items-title">
                  <ShoppingBag className="icon-xs text-gold" />
                  <span>Items Stored in Order ({confirmedOrder?.items?.length || 0})</span>
                </h5>
                <div className="confirmed-items-table">
                  {confirmedOrder?.items?.map((item) => (
                    <div key={item.id} className="confirmed-item-row">
                      <div className="confirmed-item-meta">
                        <span className="confirmed-item-qty">{item.quantity}x</span>
                        <span className="confirmed-item-name">
                          {item.product?.name || `Product #${item.productId}`}
                        </span>
                      </div>
                      <span className="confirmed-item-subtotal">
                        &#8377;{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Workflow Steps Tracker */}
              <div className="order-workflow-tracker">
                <div className="workflow-step active">
                  <div className="step-circle">&#x2713;</div>
                  <div className="step-info">
                    <strong>1. Order Placed</strong>
                    <span>Items stored &amp; queued</span>
                  </div>
                </div>
                <div className="workflow-step active">
                  <div className="step-circle pulse">2</div>
                  <div className="step-info">
                    <strong>2. Staff Gathering</strong>
                    <span>Items being readied</span>
                  </div>
                </div>
                <div className="workflow-step pending">
                  <div className="step-circle">3</div>
                  <div className="step-info">
                    <strong>3. Ready Notification</strong>
                    <span>Alert sent to your account</span>
                  </div>
                </div>
                <div className="workflow-step pending">
                  <div className="step-circle">4</div>
                  <div className="step-info">
                    <strong>4. Store Pickup</strong>
                    <span>Show Token &amp; collect</span>
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="confirmed-footer-actions">
                <button
                  type="button"
                  onClick={() => {
                    handleModalClose();
                    onOpenMyOrders();
                  }}
                  className="btn btn-royal-outline flex-1"
                >
                  <Ticket className="icon-xs" />
                  <span>View in My Orders</span>
                </button>
                <button
                  type="button"
                  onClick={handleModalClose}
                  className="btn btn-gold flex-1"
                >
                  <span>Done / Continue Shopping</span>
                  <ArrowRight className="icon-xs" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
