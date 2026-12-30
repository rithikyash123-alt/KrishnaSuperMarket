// src/components/common/Footer.jsx
// Royal blue & gold store footer with store details, hours, links, and customer support

import React from 'react';
import {
  ShoppingBag,
  MapPin,
  Phone,
  Mail,
  Clock,
  Heart,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  ShieldCheck,
} from 'lucide-react';

export default function Footer() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="footer-container">
      {/* Top Value Strip */}
      <div className="footer-trust-strip">
        <div className="container footer-trust-grid">
          <div className="trust-item">
            <span className="trust-icon">&#x1F99A;</span>
            <div>
              <h5>Divine Purity</h5>
              <p>Traditional grading &amp; hygienic packaging</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">&#x26A1;</span>
            <div>
              <h5>Fast Doorstep Delivery</h5>
              <p>Fresh orders delivered across town daily</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">&#x1F4B3;</span>
            <div>
              <h5>100% Safe Payments</h5>
              <p>Secure online checkout &amp; cash on delivery</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon">&#x1F91D;</span>
            <div>
              <h5>Fair Everyday Prices</h5>
              <p>Honest supermarket rates for local families</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="footer-main">
        <div className="container footer-grid">
          {/* Brand Info */}
          <div className="footer-col brand-col">
            <div className="brand-logo footer-logo">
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
            </div>
            <p className="footer-desc">
              Your premier neighborhood grocery destination dedicated to farm-fresh vegetables, cold-pressed oils, pure dairy, aromatic spices, and sacred pooja essentials.
            </p>
            <div className="footer-social-links">
              <a href="#social" className="social-icon-btn" title="Facebook">
                <Facebook className="icon-xs" />
              </a>
              <a href="#social" className="social-icon-btn" title="Instagram">
                <Instagram className="icon-xs" />
              </a>
              <a href="#social" className="social-icon-btn" title="Twitter">
                <Twitter className="icon-xs" />
              </a>
              <a href="#social" className="social-icon-btn" title="YouTube">
                <Youtube className="icon-xs" />
              </a>
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="footer-col">
            <h4 className="footer-heading">Quick Navigation</h4>
            <ul className="footer-links-list">
              <li>
                <a href="#">Home</a>
              </li>
              <li>
                <button onClick={() => scrollTo('categories')} className="footer-link-btn">
                  Grocery Categories
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('products')} className="footer-link-btn">
                  Featured Products
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('offers')} className="footer-link-btn">
                  Festive &amp; Special Offers
                </button>
              </li>
              <li>
                <button onClick={() => scrollTo('ai-nutrition')} className="footer-link-btn">
                  AI Nutrition Assistant
                </button>
              </li>
            </ul>
          </div>

          {/* Store Hours & Address */}
          <div className="footer-col">
            <h4 className="footer-heading">Store Timings &amp; Location</h4>
            <ul className="footer-info-list">
              <li>
                <Clock className="icon-sm text-gold" />
                <div>
                  <strong>Open 7 Days a Week</strong>
                  <p>7:00 AM &ndash; 10:00 PM</p>
                </div>
              </li>
              <li>
                <MapPin className="icon-sm text-gold" />
                <div>
                  <strong>Store Address</strong>
                  <p>Sri Krishna Super Market, Main Bazaar Road, Sri Krishna Complex</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div className="footer-col">
            <h4 className="footer-heading">Customer Care</h4>
            <ul className="footer-info-list">
              <li>
                <Phone className="icon-sm text-gold" />
                <div>
                  <strong>Phone Support</strong>
                  <p>+91 98765 43210</p>
                </div>
              </li>
              <li>
                <Mail className="icon-sm text-gold" />
                <div>
                  <strong>Email Us</strong>
                  <p>care@srikrishnasupermarket.com</p>
                </div>
              </li>
            </ul>
            <div className="fssai-pill">
              <ShieldCheck className="icon-xs text-gold" />
              <span>FSSAI Certified Supermarket</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Bottom Bar */}
      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p>
            &copy; {new Date().getFullYear()} Sri Krishna Super Market. All rights reserved. Made with devotion &amp; care.
          </p>
          <p className="built-with">
            Powered by React, Express, PostgreSQL &amp; Prisma
          </p>
        </div>
      </div>
    </footer>
  );
}
