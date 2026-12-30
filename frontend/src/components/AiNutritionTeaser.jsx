// src/components/AiNutritionTeaser.jsx
// Teaser section introducing the upcoming AI Nutrition Assistant feature

import React, { useState } from 'react';
import { Bot, Sparkles, Flame, Dumbbell, Wheat, Heart, Check, ArrowRight } from 'lucide-react';

export default function AiNutritionTeaser() {
  const [waitlistJoined, setWaitlistJoined] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  const handleJoinWaitlist = (e) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setWaitlistJoined(true);
      setEmailInput('');
    }
  };

  const nutritionPillars = [
    {
      icon: Flame,
      title: "Calories & Energy",
      desc: "Instant energy profiles per serving so you balance your daily nutritional intake effortlessly.",
      tag: "Smart Calorie Tracker",
    },
    {
      icon: Dumbbell,
      title: "Protein Content",
      desc: "Spot high-protein lentils, dairy, and grains for muscle replenishment and wholesome family strength.",
      tag: "Pure Protein Analysis",
    },
    {
      icon: Wheat,
      title: "Carbohydrates & Fiber",
      desc: "Identify diabetic-friendly, low-GI whole grains and digestive fiber for sustained vitality.",
      tag: "Complex Carb Insights",
    },
    {
      icon: Heart,
      title: "Healthy Fats & Omegas",
      desc: "Understand natural cold-pressed lipids and good fats that protect and nourish your cardiovascular health.",
      tag: "Cardio Health Ratio",
    },
  ];

  return (
    <section id="ai-nutrition" className="ai-nutrition-section">
      <div className="container">
        <div className="ai-teaser-card">
          <div className="ai-teaser-glow"></div>
          
          <div className="ai-teaser-header">
            <div className="ai-badge">
              <Bot className="icon-xs text-gold" />
              <span>Coming Soon &bull; AI Grocery Intelligence</span>
            </div>

            <h2 className="ai-teaser-title">
              Meet Your Future <span className="gold-text-glow">AI Nutrition Assistant</span>
            </h2>

            <p className="ai-teaser-subtitle">
              We believe pure groceries should build pure health. Sri Krishna Super Market is integrating AI-driven dietary intelligence directly into your shopping cart to reveal exact nutrition metrics for every product.
            </p>
          </div>

          {/* 4 Nutrition Metrics Grid */}
          <div className="nutrition-metrics-grid">
            {nutritionPillars.map((pillar, index) => {
              const IconComp = pillar.icon;
              return (
                <div key={index} className="metric-box">
                  <div className="metric-box-top">
                    <div className="metric-icon-circle">
                      <IconComp className="icon-sm text-gold" />
                    </div>
                    <span className="metric-tag">{pillar.tag}</span>
                  </div>
                  <h3 className="metric-title">{pillar.title}</h3>
                  <p className="metric-desc">{pillar.desc}</p>
                </div>
              );
            })}
          </div>

          {/* Interactive Waitlist Box */}
          <div className="ai-waitlist-box">
            <div className="ai-waitlist-info">
              <Sparkles className="icon-sm text-gold" />
              <div>
                <h4>Be the First to Experience AI Nutrition</h4>
                <p>Get notified the moment our intelligent nutritional recommendation engine goes live.</p>
              </div>
            </div>

            {waitlistJoined ? (
              <div className="waitlist-success-badge">
                <Check className="icon-xs" />
                <span>You're on the priority waitlist! We will notify you at launch.</span>
              </div>
            ) : (
              <form onSubmit={handleJoinWaitlist} className="waitlist-form">
                <input
                  type="email"
                  placeholder="Enter your email for early access"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  required
                  className="waitlist-input"
                />
                <button type="submit" className="btn btn-gold waitlist-btn">
                  <span>Notify Me</span>
                  <ArrowRight className="icon-xs" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
