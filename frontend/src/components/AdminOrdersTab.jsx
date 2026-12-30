// src/components/AdminOrdersTab.jsx
// Supermarket Manager & Admin Orders Dashboard
// Enables store staff to view orders, mark items as readied, and verify customer pickup tokens to complete delivery

import React, { useState, useEffect } from 'react';
import {
  PackageCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  RefreshCw,
  Ticket,
  User,
  ShoppingBag,
  Store,
  Sparkles,
  ShieldCheck,
  Banknote,
  Building2,
  Calendar,
  X,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import orderApi from '../api/orderApi';

export default function AdminOrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  // Token Verification Modal state
  const [verifyModalOrder, setVerifyModalOrder] = useState(null);
  const [enteredToken, setEnteredToken] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');

  // Status updating state
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const fetchOrders = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const data = await orderApi.getAllOrders({
        status: statusFilter,
        search: searchQuery,
      });
      setOrders(data || []);
    } catch (err) {
      console.error('Failed to fetch store orders:', err);
      setError('Failed to load orders. Please make sure your admin session is active.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders();
  };

  // Staff marks items as readied
  const handleMarkAsReady = async (order) => {
    setUpdatingOrderId(order.id);
    setActionSuccess('');
    setError('');

    try {
      await orderApi.updateOrderStatus(order.id, 'READY_FOR_PICKUP');
      setActionSuccess(
        `Order #${order.orderNumber} items marked as READIED! Notification sent to customer ${order.user?.name}.`
      );
      // Refresh list
      fetchOrders(true);
    } catch (err) {
      setError(err.message || 'Failed to update order status to ready.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Staff opens token verification dialog to deliver
  const openTokenVerification = (order) => {
    setVerifyModalOrder(order);
    setEnteredToken('');
    setVerifyError('');
  };

  // Submit token verification
  const handleVerifyAndDeliver = async (e) => {
    e.preventDefault();
    if (!enteredToken.trim()) {
      setVerifyError('Please enter the customer’s Pickup Token/Coupon code.');
      return;
    }

    setVerifying(true);
    setVerifyError('');

    try {
      await orderApi.verifyPickupAndDeliver(verifyModalOrder.id, enteredToken.trim());
      setActionSuccess(
        `Pickup Token verified successfully! Order #${verifyModalOrder.orderNumber} marked as DELIVERED & HANDED OVER.`
      );
      setVerifyModalOrder(null);
      fetchOrders(true);
    } catch (err) {
      setVerifyError(
        err.message || 'Token verification failed. Please re-check the customer coupon pass.'
      );
    } finally {
      setVerifying(false);
    }
  };

  // Stats calculation
  const totalCount = orders.length;
  const placedCount = orders.filter((o) => o.status === 'PLACED').length;
  const readyCount = orders.filter((o) => o.status === 'READY_FOR_PICKUP').length;
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;

  return (
    <div className="admin-orders-tab-container">
      {/* Top Notification Alerts */}
      {actionSuccess && (
        <div className="admin-alert-banner success">
          <CheckCircle2 className="icon-sm" />
          <span>{actionSuccess}</span>
          <button onClick={() => setActionSuccess('')} className="alert-close-btn">
            <X className="icon-xs" />
          </button>
        </div>
      )}

      {error && (
        <div className="admin-alert-banner error">
          <AlertCircle className="icon-sm" />
          <span>{error}</span>
          <button onClick={() => setError('')} className="alert-close-btn">
            <X className="icon-xs" />
          </button>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="admin-stats-grid">
        <div
          className={`admin-stat-card ${statusFilter === 'ALL' ? 'active' : ''}`}
          onClick={() => setStatusFilter('ALL')}
        >
          <div className="stat-card-top">
            <span className="stat-card-label">Total Store Orders</span>
            <ShoppingBag className="icon-sm text-gold" />
          </div>
          <span className="stat-card-value">{totalCount}</span>
          <span className="stat-card-hint">All store pickup requests</span>
        </div>

        <div
          className={`admin-stat-card ${statusFilter === 'PLACED' ? 'active' : ''}`}
          onClick={() => setStatusFilter('PLACED')}
        >
          <div className="stat-card-top">
            <span className="stat-card-label">Needs Gathering &amp; Readying</span>
            <Clock className="icon-sm text-amber-400" />
          </div>
          <span className="stat-card-value text-amber-400">{placedCount}</span>
          <span className="stat-card-hint">Staff needs to assemble items</span>
        </div>

        <div
          className={`admin-stat-card ${statusFilter === 'READY_FOR_PICKUP' ? 'active' : ''}`}
          onClick={() => setStatusFilter('READY_FOR_PICKUP')}
        >
          <div className="stat-card-top">
            <span className="stat-card-label">Ready for Pickup</span>
            <Sparkles className="icon-sm text-blue-400" />
          </div>
          <span className="stat-card-value text-blue-400">{readyCount}</span>
          <span className="stat-card-hint">Waiting for customer at counter</span>
        </div>

        <div
          className={`admin-stat-card ${statusFilter === 'DELIVERED' ? 'active' : ''}`}
          onClick={() => setStatusFilter('DELIVERED')}
        >
          <div className="stat-card-top">
            <span className="stat-card-label">Delivered &amp; Completed</span>
            <CheckCircle2 className="icon-sm text-emerald-400" />
          </div>
          <span className="stat-card-value text-emerald-400">{deliveredCount}</span>
          <span className="stat-card-hint">Tokens verified &amp; handed over</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="admin-orders-controls">
        <div className="status-tabs-strip">
          {['ALL', 'PLACED', 'READY_FOR_PICKUP', 'DELIVERED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`status-tab-btn ${statusFilter === st ? 'active' : ''}`}
            >
              {st === 'ALL'
                ? 'All Orders'
                : st === 'PLACED'
                ? 'Needs Readying'
                : st === 'READY_FOR_PICKUP'
                ? 'Ready at Counter'
                : 'Delivered'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="admin-orders-search-form">
          <div className="search-input-wrap">
            <Search className="icon-xs" />
            <input
              type="text"
              placeholder="Search by Order #, Customer, or Token..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="admin-search-input"
            />
          </div>
          <button type="submit" className="btn btn-royal btn-sm">
            Search
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              fetchOrders(true);
            }}
            className="btn btn-outline btn-sm"
            title="Refresh order queue"
            disabled={refreshing}
          >
            <RefreshCw className={`icon-xs ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </form>
      </div>

      {/* Orders List / Cards */}
      <div className="admin-orders-table-wrapper">
        {loading ? (
          <div className="orders-loading-state">
            <Loader2 className="icon-lg text-gold animate-spin" />
            <p>Loading supermarket orders queue...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="empty-orders-view">
            <Store className="icon-lg text-slate" />
            <h4>No Orders Found</h4>
            <p>No customer orders match the selected filter criteria.</p>
          </div>
        ) : (
          <div className="admin-order-cards-list">
            {orders.map((order) => {
              const isPlaced = order.status === 'PLACED';
              const isReady = order.status === 'READY_FOR_PICKUP';
              const isDelivered = order.status === 'DELIVERED';

              return (
                <div
                  key={order.id}
                  className={`admin-order-card ${
                    isReady ? 'card-ready' : isPlaced ? 'card-placed' : ''
                  }`}
                >
                  {/* Card Header */}
                  <div className="admin-order-header">
                    <div className="order-meta-info">
                      <div className="order-num-row">
                        <span className="admin-order-num">
                          Order #{order.orderNumber || order.id}
                        </span>
                        <span
                          className={`status-pill ${
                            isReady
                              ? 'status-ready'
                              : isDelivered
                              ? 'status-delivered'
                              : 'status-placed'
                          }`}
                        >
                          {order.status === 'READY_FOR_PICKUP'
                            ? 'Ready for Pickup'
                            : order.status === 'DELIVERED'
                            ? 'Delivered'
                            : 'Needs Readying'}
                        </span>
                      </div>
                      <span className="admin-order-timestamp">
                        <Calendar className="icon-xs" />
                        {new Date(order.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="order-customer-info">
                      <div className="customer-name-row">
                        <User className="icon-xs text-gold" />
                        <span className="font-semibold">{order.user?.name}</span>
                      </div>
                      <span className="customer-email-sub">{order.user?.email}</span>
                    </div>

                    <div className="order-payment-box">
                      <span className="payment-type-tag">
                        {order.paymentMethod === 'NET_BANKING' ? (
                          <>
                            <Building2 className="icon-xs text-blue-400" /> Net Banking (Paid)
                          </>
                        ) : (
                          <>
                            <Banknote className="icon-xs text-amber-400" /> Cash on Delivery (Pay at Counter)
                          </>
                        )}
                      </span>
                      <span className="order-grand-total">
                        Total: <strong>&#8377;{order.total.toFixed(2)}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Registered Pickup Token Display */}
                  <div className="admin-token-banner">
                    <div className="token-banner-left">
                      <Ticket className="icon-xs text-gold" />
                      <span>Assigned Pickup Token:</span>
                      <strong className="token-badge">{order.pickupToken}</strong>
                    </div>
                    {isReady && (
                      <span className="token-banner-hint text-gold font-medium">
                        &#x26A0;&#xFE0F; Customer must show this token at the counter before handover.
                      </span>
                    )}
                  </div>

                  {/* Items Ordered List */}
                  <div className="admin-order-items-box">
                    <span className="items-box-title">
                      Products to Gather &amp; Package ({order.items?.length || 0} items):
                    </span>
                    <div className="admin-items-grid">
                      {order.items?.map((item) => (
                        <div key={item.id} className="admin-item-row">
                          <div className="admin-item-info">
                            <span className="admin-item-qty">{item.quantity}x</span>
                            <span className="admin-item-name">
                              {item.product?.name || `Product #${item.productId}`}
                            </span>
                          </div>
                          <span className="admin-item-cost">
                            &#8377;{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                    {order.notes && (
                      <div className="admin-order-notes">
                        <strong>Customer Special Request:</strong> {order.notes}
                      </div>
                    )}
                  </div>

                  {/* Action Bar for Admin / Store Manager */}
                  <div className="admin-order-actions">
                    {/* Action 1: Mark as Readied and Ready for Pickup */}
                    {isPlaced && (
                      <button
                        onClick={() => handleMarkAsReady(order)}
                        disabled={updatingOrderId === order.id}
                        className="btn btn-gold btn-sm"
                        title="Mark products assembled and send notification to customer"
                      >
                        {updatingOrderId === order.id ? (
                          <>
                            <Loader2 className="icon-xs animate-spin" />
                            <span>Updating Store &amp; Notifying User...</span>
                          </>
                        ) : (
                          <>
                            <PackageCheck className="icon-xs" />
                            <span>Mark Items Readied (Send Ready Notification)</span>
                          </>
                        )}
                      </button>
                    )}

                    {/* Action 2: Customer arrived at store -> Verify Token & Hand Over */}
                    {isReady && (
                      <button
                        onClick={() => openTokenVerification(order)}
                        className="btn btn-emerald btn-sm"
                        title="Verify customer's pickup token/coupon before handover"
                      >
                        <ShieldCheck className="icon-xs" />
                        <span>Verify Pickup Token &amp; Deliver</span>
                        <ArrowRight className="icon-xs" />
                      </button>
                    )}

                    {/* Delivered Indicator */}
                    {isDelivered && (
                      <div className="delivered-badge-pill">
                        <CheckCircle2 className="icon-xs text-emerald-400" />
                        <span>
                          Delivered &amp; Collected on{' '}
                          {order.deliveredAt
                            ? new Date(order.deliveredAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : 'Confirmed'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Token Verification Modal Popup */}
      {verifyModalOrder && (
        <div className="cart-drawer-overlay token-verify-overlay" onClick={() => setVerifyModalOrder(null)}>
          <div className="token-verify-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="token-verify-header">
              <div className="verify-title-wrap">
                <ShieldCheck className="icon-sm text-gold" />
                <div>
                  <h4 className="verify-heading">Verify Customer Pickup Token</h4>
                  <p className="verify-subheading">
                    Order #{verifyModalOrder.orderNumber} &bull; Customer: {verifyModalOrder.user?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setVerifyModalOrder(null)}
                className="drawer-close-btn"
                title="Cancel"
              >
                <X className="icon-sm" />
              </button>
            </div>

            <form onSubmit={handleVerifyAndDeliver} className="token-verify-body">
              {verifyError && (
                <div className="checkout-alert-error">
                  <AlertCircle className="icon-xs" />
                  <span>{verifyError}</span>
                </div>
              )}

              <p className="verify-description">
                Ask the customer at the counter for their <strong>Pickup Token / Coupon Code</strong>{' '}
                received on their order confirmation pass. Enter it below to unlock and finalize the delivery.
              </p>

              <div className="verify-input-group">
                <label className="input-label" htmlFor="pickupTokenInput">
                  Enter Customer's Token Code:
                </label>
                <div className="token-input-wrapper">
                  <Ticket className="icon-xs text-gold" />
                  <input
                    id="pickupTokenInput"
                    type="text"
                    placeholder="e.g. PICKUP-849201"
                    value={enteredToken}
                    onChange={(e) => setEnteredToken(e.target.value.toUpperCase())}
                    className="token-input-field"
                    autoFocus
                  />
                </div>
                <span className="token-match-hint">
                  Required Token:{' '}
                  <span className="font-mono text-gold">{verifyModalOrder.pickupToken}</span>
                </span>
              </div>

              <div className="verify-modal-actions">
                <button
                  type="button"
                  onClick={() => setVerifyModalOrder(null)}
                  className="btn btn-outline flex-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifying}
                  className="btn btn-emerald flex-1"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="icon-xs animate-spin" />
                      <span>Verifying Token...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="icon-xs" />
                      <span>Confirm Token &amp; Mark Delivered</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
