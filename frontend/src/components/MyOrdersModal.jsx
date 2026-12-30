// src/components/MyOrdersModal.jsx
// Modal for viewing customer's active and past orders, pickup tokens, and live store readiness status

import React, { useState, useEffect } from 'react';
import {
  X,
  ShoppingBag,
  Ticket,
  Copy,
  Check,
  Clock,
  CheckCircle2,
  Package,
  Store,
  RefreshCw,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Banknote,
  Building2,
} from 'lucide-react';
import orderApi from '../api/orderApi';

export default function MyOrdersModal({ isOpen, onClose }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [copiedTokenId, setCopiedTokenId] = useState(null);
  const [expandedOrderId, setExpandedOrderId] = useState(null);

  const fetchOrders = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const data = await orderApi.getMyOrders();
      setOrders(data || []);
      // Expand the first order by default if available
      if (data && data.length > 0 && expandedOrderId === null) {
        setExpandedOrderId(data[0].id);
      }
    } catch (err) {
      console.error('Failed to load user orders:', err);
      setError('Unable to fetch your orders. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchOrders();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyToken = (orderId, token) => {
    if (!token) return;
    navigator.clipboard.writeText(token);
    setCopiedTokenId(orderId);
    setTimeout(() => setCopiedTokenId(null), 2500);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'READY_FOR_PICKUP':
        return (
          <span className="status-pill status-ready animate-pulse">
            <Sparkles className="icon-xs" /> Ready for Pickup!
          </span>
        );
      case 'DELIVERED':
        return (
          <span className="status-pill status-delivered">
            <CheckCircle2 className="icon-xs" /> Collected / Delivered
          </span>
        );
      case 'BEING_READIED':
      case 'PROCESSING':
        return (
          <span className="status-pill status-processing">
            <Clock className="icon-xs" /> Gathering Items
          </span>
        );
      case 'PLACED':
      case 'PENDING':
      default:
        return (
          <span className="status-pill status-placed">
            <Clock className="icon-xs" /> Order Received
          </span>
        );
    }
  };

  return (
    <div className="cart-drawer-overlay my-orders-backdrop" onClick={onClose}>
      <div
        className="my-orders-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="my-orders-header">
          <div className="orders-header-title">
            <Ticket className="icon-sm text-gold" />
            <div>
              <h3 className="modal-heading">My Supermarket Orders &amp; Pickup Passes</h3>
              <p className="modal-subheading">
                Track order preparation status &amp; view your store pickup tokens
              </p>
            </div>
          </div>
          <div className="orders-header-actions">
            <button
              onClick={() => fetchOrders(true)}
              className="refresh-orders-btn"
              title="Refresh status"
              disabled={refreshing}
            >
              <RefreshCw className={`icon-xs ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button onClick={onClose} className="drawer-close-btn" title="Close">
              <X className="icon-sm" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="my-orders-body">
          {loading ? (
            <div className="orders-loading-state">
              <RefreshCw className="icon-md animate-spin text-gold" />
              <p>Fetching your orders from Sri Krishna Super Market...</p>
            </div>
          ) : error ? (
            <div className="orders-error-state">
              <AlertCircle className="icon-md text-red-400" />
              <p>{error}</p>
              <button onClick={() => fetchOrders(true)} className="btn btn-royal-outline btn-sm">
                Retry
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="empty-orders-view">
              <div className="empty-cart-icon-circle">
                <ShoppingBag className="icon-lg text-slate" />
              </div>
              <h4>No Orders Placed Yet</h4>
              <p>Add items from our catalog to your basket and proceed to checkout.</p>
              <button onClick={onClose} className="btn btn-gold btn-sm">
                Start Shopping Now
              </button>
            </div>
          ) : (
            <div className="orders-list-container">
              {orders.map((order) => {
                const isExpanded = expandedOrderId === order.id;
                const isReady = order.status === 'READY_FOR_PICKUP';

                return (
                  <div
                    key={order.id}
                    className={`order-card-wrapper ${isReady ? 'ready-highlight' : ''}`}
                  >
                    {/* Ready for Pickup Hero Banner if active */}
                    {isReady && (
                      <div className="order-ready-alert-strip">
                        <div className="ready-alert-left">
                          <Sparkles className="icon-sm text-gold" />
                          <div>
                            <strong>Items Readied and Kept for You!</strong>
                            <p>
                              Store staff has gathered and packed your groceries. Please visit the Sri
                              Krishna express counter with your Pickup Token!
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Order Card Header */}
                    <div
                      className="order-card-summary"
                      onClick={() =>
                        setExpandedOrderId(isExpanded ? null : order.id)
                      }
                    >
                      <div className="order-summary-left">
                        <span className="order-number-title">
                          Order #{order.orderNumber || order.id}
                        </span>
                        <span className="order-date-text">
                          Placed on: {new Date(order.createdAt).toLocaleString()}
                        </span>
                        <div className="order-badges-row">
                          {getStatusBadge(order.status)}
                          <span className="payment-method-badge">
                            {order.paymentMethod === 'NET_BANKING' ? (
                              <>
                                <Building2 className="icon-xs" /> Net Banking (Paid)
                              </>
                            ) : (
                              <>
                                <Banknote className="icon-xs" /> Cash on Delivery (Pay at Shop)
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="order-summary-right">
                        <div className="order-amount-display">
                          <span className="order-total-label">Total Amount:</span>
                          <span className="order-total-val">&#8377;{order.total.toFixed(2)}</span>
                        </div>
                        <button
                          className="accordion-toggle-btn"
                          aria-label="Toggle order details"
                        >
                          {isExpanded ? (
                            <ChevronUp className="icon-xs" />
                          ) : (
                            <ChevronDown className="icon-xs" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Pickup Pass Card & Details (Always visible or expanded) */}
                    <div className="order-pass-mini-card">
                      <div className="mini-pass-left">
                        <Ticket className="icon-xs text-gold" />
                        <div>
                          <span className="mini-pass-label">IN-STORE PICKUP TOKEN:</span>
                          <span className="mini-pass-token">{order.pickupToken}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopyToken(order.id, order.pickupToken)}
                        className="copy-mini-token-btn"
                        title="Copy Pickup Token"
                      >
                        {copiedTokenId === order.id ? (
                          <>
                            <Check className="icon-xs text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="icon-xs" />
                            <span>Copy Token</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Expanded Items Breakdown */}
                    {isExpanded && (
                      <div className="order-expanded-details">
                        <h6 className="items-heading">
                          <Package className="icon-xs text-gold" />
                          <span>Packaged Items ({order.items?.length || 0}):</span>
                        </h6>
                        <div className="order-items-grid">
                          {order.items?.map((item) => (
                            <div key={item.id} className="order-item-detail-row">
                              <div className="order-item-left">
                                <span className="item-qty-badge">{item.quantity}x</span>
                                <span className="item-name-text">
                                  {item.product?.name || `Product #${item.productId}`}
                                </span>
                              </div>
                              <span className="item-price-text">
                                &#8377;{(item.price * item.quantity).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>

                        {order.notes && (
                          <div className="order-notes-pill">
                            <strong>Note to store:</strong> {order.notes}
                          </div>
                        )}

                        {/* Store Pickup Counter Instructions */}
                        <div className="pickup-counter-instructions">
                          <Store className="icon-xs text-gold" />
                          <span>
                            Pickup Location: <strong>Sri Krishna Super Market, Main Bazaar Counter #3</strong>. Present Token <strong>{order.pickupToken}</strong> to collect your items.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
