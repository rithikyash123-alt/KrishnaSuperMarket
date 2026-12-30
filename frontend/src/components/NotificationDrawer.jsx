// src/components/NotificationDrawer.jsx
// Drawer / Dropdown for user store notifications (Order Placed, Ready for Pickup, Delivered)

import React, { useState, useEffect } from 'react';
import {
  Bell,
  X,
  CheckCheck,
  PackageCheck,
  Sparkles,
  ShoppingBag,
  Clock,
  ArrowRight,
} from 'lucide-react';
import notificationApi from '../api/notificationApi';

export default function NotificationDrawer({
  isOpen,
  onClose,
  onOpenMyOrders = () => {},
}) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationApi.getMyNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.warn('Could not fetch notifications:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      try {
        await notificationApi.markAsRead(notif.id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (err) {
        console.error('Error marking as read:', err);
      }
    }
    onClose();
    onOpenMyOrders();
  };

  if (!isOpen) return null;

  return (
    <div className="cart-drawer-overlay notif-drawer-overlay" onClick={onClose}>
      <div
        className="notif-drawer-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="notif-drawer-header">
          <div className="notif-header-title">
            <Bell className="icon-sm text-gold" />
            <h3>Store Notifications</h3>
            {unreadCount > 0 && (
              <span className="notif-badge-count">{unreadCount} new</span>
            )}
          </div>
          <div className="notif-header-actions">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="mark-all-read-btn"
                title="Mark all as read"
              >
                <CheckCheck className="icon-xs" />
                <span>Mark all read</span>
              </button>
            )}
            <button onClick={onClose} className="drawer-close-btn" title="Close">
              <X className="icon-sm" />
            </button>
          </div>
        </div>

        {/* List of notifications */}
        <div className="notif-drawer-body">
          {notifications.length === 0 ? (
            <div className="empty-notif-view">
              <div className="empty-cart-icon-circle">
                <Bell className="icon-lg text-slate" />
              </div>
              <h4>No Notifications Yet</h4>
              <p>
                When you place a store pickup order, you will receive updates here as soon
                as the supermarket gathers and readies your items.
              </p>
            </div>
          ) : (
            <div className="notif-items-list">
              {notifications.map((notif) => {
                const isReady = notif.type === 'READY_FOR_PICKUP';

                return (
                  <div
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    className={`notif-card-item ${notif.isRead ? 'read' : 'unread'} ${
                      isReady ? 'notif-ready-card' : ''
                    }`}
                  >
                    <div className="notif-item-icon-box">
                      {isReady ? (
                        <Sparkles className="icon-sm text-gold animate-bounce" />
                      ) : notif.type === 'DELIVERED' ? (
                        <PackageCheck className="icon-sm text-emerald-400" />
                      ) : (
                        <ShoppingBag className="icon-sm text-blue-400" />
                      )}
                    </div>
                    <div className="notif-item-content">
                      <div className="notif-item-top">
                        <h5 className="notif-item-title">{notif.title}</h5>
                        {!notif.isRead && <span className="notif-unread-dot" />}
                      </div>
                      <p className="notif-item-message">{notif.message}</p>
                      <div className="notif-item-footer">
                        <span className="notif-time-text">
                          <Clock className="icon-xs" />
                          {new Date(notif.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="notif-view-order-link">
                          <span>View Order Pass</span>
                          <ArrowRight className="icon-xs" />
                        </span>
                      </div>
                    </div>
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
