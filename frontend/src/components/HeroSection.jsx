// src/components/HeroSection.jsx
// Premium Krishna-inspired hero banner with royal blue & gold styling

import React from 'react';
import { ArrowRight, Sparkles, CheckCircle2, ShieldCheck, HeartHandshake, Truck } from 'lucide-react';

export default function HeroSection() {
  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="hero-section">
      <div className="hero-bg-embellishment"></div>
      <div className="container hero-container">
        {/* Left Column: Headline and CTAs */}
        <div className="hero-content">
          <div className="hero-tag">
            <span className="peacock-feather-dot"></span>
            <Sparkles className="icon-xs text-gold" />
            <span>Divine Quality &bull; 100% Pure &amp; Farm Fresh</span>
          </div>

          <h1 className="hero-title">
            Pure, Fresh &amp; Blessed <br />
            <span className="gold-text-glow">Everyday Groceries</span>
          </h1>

          <p className="hero-description">
            Welcome to Sri Krishna Super Market. We bring you hand-picked fresh produce, aromatic spices, wholesome grains, and pure dairy—delivered with care and devotion straight to your home.
          </p>

          <div className="hero-cta-group">
            <button
              onClick={() => scrollToSection('products')}
              className="btn btn-gold btn-lg"
            >
              <span>Shop Now</span>
              <ArrowRight className="icon-sm" />
            </button>

            <button
              onClick={() => scrollToSection('categories')}
              className="btn btn-royal-outline btn-lg"
            >
              <span>Explore Categories</span>
            </button>
          </div>

          {/* Quick trust metrics */}
          <div className="hero-trust-metrics">
            <div className="trust-metric-item">
              <ShieldCheck className="icon-sm text-gold" />
              <span>Certified Quality</span>
            </div>
            <div className="trust-metric-item">
              <Truck className="icon-sm text-gold" />
              <span>Same-Day Delivery</span>
            </div>
            <div className="trust-metric-item">
              <HeartHandshake className="icon-sm text-gold" />
              <span>Trusted Neighborhood Store</span>
            </div>
          </div>
        </div>

        {/* Right Column: Krishna Supermarket Feature Seal */}
        <div className="hero-visual">
          <div className="hero-card-frame">
            <div className="hero-card-glow"></div>
            <div className="hero-card-inner">
              <div className="krishna-emblem-badge">
                <span className="krishna-symbol">&#x0950;</span>
                <span className="krishna-sub">Sri Krishna Super Market</span>
              </div>

              <div className="hero-feature-highlights">
                <div className="feature-highlight-box">
                  <div className="feature-icon-circle">
                    <CheckCircle2 className="icon-sm text-gold" />
                  </div>
                  <div>
                    <h4>100% Pure &amp; Unadulterated</h4>
                    <p>Rigorous quality checks on pulses, rice &amp; cold-pressed oils</p>
                  </div>
                </div>

                <div className="feature-highlight-box">
                  <div className="feature-icon-circle">
                    <CheckCircle2 className="icon-sm text-gold" />
                  </div>
                  <div>
                    <h4>Morning Farm Fresh Dairy</h4>
                    <p>Pure cow milk, organic butter &amp; paneer delivered fresh daily</p>
                  </div>
                </div>

                <div className="feature-highlight-box">
                  <div className="feature-icon-circle">
                    <CheckCircle2 className="icon-sm text-gold" />
                  </div>
                  <div>
                    <h4>Sacred Festival &amp; Pooja Staples</h4>
                    <p>Authentic camphor, pure cow ghee, incenses &amp; specialty ingredients</p>
                  </div>
                </div>
              </div>

              <div className="hero-card-footer">
                <span className="live-status-dot"></span>
                <span>Store Open: 7:00 AM &ndash; 10:00 PM Daily</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
