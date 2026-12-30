// src/components/OffersSection.jsx
// Reusable promotional section for festival and seasonal grocery offers

import React from 'react';
import { Tag, Sparkles, Calendar, ArrowRight, Gift } from 'lucide-react';

export default function OffersSection({ onShopNow }) {
  const offers = [
    {
      id: 1,
      badge: "Festive Special",
      title: "Festive Pooja & Kitchen Essentials",
      description: "Hand-picked pure cow ghee, camphor, incense, premium cardamom, and festive dry fruits curated for your sacred celebrations.",
      highlight: "Special Seasonal Packaging",
      actionText: "Browse Festive Staples",
    },
    {
      id: 2,
      badge: "Daily Essential",
      title: "Farm-Fresh Sunrise Dairy Pass",
      description: "Rich, unadulterated cow milk, stone-churned butter, and artisanal curd sourced daily from trusted local dairy farmers.",
      highlight: "Delivered Every Morning",
      actionText: "View Dairy Range",
    },
    {
      id: 3,
      badge: "Kitchen Saver",
      title: "Harvest Grains & Cold-Pressed Oils",
      description: "Naturally grown aged rice, unpolished dal varieties, and traditionally wood-pressed edible oils for wholesome healthy cooking.",
      highlight: "Wholesale Value Packs",
      actionText: "Explore Pantry Items",
    },
  ];

  return (
    <section id="offers" className="offers-section">
      <div className="container">
        {/* Section Header */}
        <div className="section-title-center">
          <div className="section-badge-gold">
            <Gift className="icon-xs text-gold" />
            <span>Seasonal &amp; Festive Specials</span>
          </div>
          <h2 className="section-heading-lg">Special Supermarket Offers</h2>
          <p className="section-subheading">
            Celebrate the abundance of traditional tastes with specially assembled grocery packages for festivals and everyday pantry replenishment.
          </p>
        </div>

        {/* Offers Cards Grid */}
        <div className="offers-grid">
          {offers.map((offer) => (
            <div key={offer.id} className="offer-card">
              <div className="offer-card-top">
                <span className="offer-pill">{offer.badge}</span>
                <Sparkles className="icon-sm text-gold" />
              </div>

              <h3 className="offer-title">{offer.title}</h3>
              <p className="offer-desc">{offer.description}</p>

              <div className="offer-highlight-bar">
                <Calendar className="icon-xs text-royal" />
                <span>{offer.highlight}</span>
              </div>

              <button
                onClick={onShopNow}
                className="btn btn-gold-outline offer-cta"
              >
                <span>{offer.actionText}</span>
                <ArrowRight className="icon-xs" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
