// src/components/WhyChooseUs.jsx
// Displays key trust pillars and value propositions for Sri Krishna Super Market

import React from 'react';
import { Award, Leaf, ShoppingCart, ShieldCheck, Truck, Star } from 'lucide-react';

export default function WhyChooseUs() {
  const benefits = [
    {
      icon: Award,
      title: "Quality Products",
      desc: "Every pulse, grain, and oil passes stringent cleanliness and purity checks before reaching our shelves.",
    },
    {
      icon: Leaf,
      title: "Fresh & Trusted",
      desc: "Direct farm sourcing ensures our vegetables, fruits, and dairy stay crisp, organic, and nutritious.",
    },
    {
      icon: ShoppingCart,
      title: "Easy Shopping",
      desc: "Browse effortlessly across smart categories with real-time stock availability and instant search.",
    },
    {
      icon: ShieldCheck,
      title: "Secure Payments",
      desc: "End-to-end encrypted checkout with UPI, Net Banking, Cards, and Cash on Delivery.",
    },
    {
      icon: Truck,
      title: "Reliable Delivery",
      desc: "Carefully handled and hygienic grocery delivery delivered promptly to your neighborhood doorstep.",
    },
  ];

  return (
    <section className="why-choose-us-section">
      <div className="container">
        <div className="section-title-center">
          <div className="section-badge-gold">
            <Star className="icon-xs text-gold" />
            <span>Our Commitment to You</span>
          </div>
          <h2 className="section-heading-lg">Why Shop at Sri Krishna Super Market?</h2>
          <p className="section-subheading">
            Rooted in tradition and dedicated to modern convenience, we promise purity, integrity, and warmth in every grocery order.
          </p>
        </div>

        <div className="benefits-grid">
          {benefits.map((item, index) => {
            const IconComponent = item.icon;
            return (
              <div key={index} className="benefit-card">
                <div className="benefit-icon-wrapper">
                  <IconComponent className="benefit-icon" />
                </div>
                <h3 className="benefit-title">{item.title}</h3>
                <p className="benefit-desc">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
