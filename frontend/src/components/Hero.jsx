import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, Star, Award, Flame } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const Hero = () => {
  const { setSelectedCategory } = useShop();

  const handleShopNow = () => {
    setSelectedCategory('all');
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="hero-section">
      <div className="hero-background">
        <img 
          src="/images/hero_banner.jpg" 
          alt="Radiant Wears Luxury Fashion Editorial" 
          className="hero-image"
        />
        <div className="hero-overlay"></div>
        <div className="hero-radial-glow"></div>
      </div>

      <div className="container hero-container">
        <div className="hero-content animate-fade-in">
          {/* Collection Tag */}
          <div className="hero-tag-wrap">
            <span className="hero-tag">
              <Sparkles size={14} className="tag-icon" />
              COLLECTION NO. 06 — THE RADIANT OBSIDIAN DROP
            </span>
          </div>

          {/* Main Title */}
          <h1 className="hero-title">
            HAUTE STREETWEAR.<br />
            <span className="text-radiant-gold">ETHEREAL PRECISION.</span>
          </h1>

          {/* Subtitle */}
          <p className="hero-subtitle">
            Uncompromising Japanese matte nylon, 520 GSM French Terry cotton, and bespoke Italian tailoring. Designed for those who command the room without saying a word.
          </p>

          {/* Actions */}
          <div className="hero-actions">
            <button className="btn btn-primary hero-btn" onClick={handleShopNow}>
              <span>EXPLORE COLLECTION</span>
              <ArrowRight size={16} />
            </button>
            <a href="#lookbook" className="btn btn-secondary hero-btn">
              <span>VIEW EDITORIAL LOOKBOOK</span>
            </a>
          </div>

          {/* Trust Highlights */}
          <div className="hero-metrics">
            <div className="metric-item">
              <div className="metric-icon-wrap">
                <Flame size={18} color="var(--accent-gold)" />
              </div>
              <div className="metric-text">
                <strong>Heavyweight 520 GSM</strong>
                <span>Artisan Quality</span>
              </div>
            </div>

            <div className="metric-item">
              <div className="metric-icon-wrap">
                <Star size={18} color="var(--accent-gold)" />
              </div>
              <div className="metric-text">
                <strong>4.9 ★ Rating</strong>
                <span>Over 2,400 Reviews</span>
              </div>
            </div>

            <div className="metric-item">
              <div className="metric-icon-wrap">
                <ShieldCheck size={18} color="var(--accent-gold)" />
              </div>
              <div className="metric-text">
                <strong>Carbon-Neutral</strong>
                <span>100% Ethical Craft</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Luxury Teaser Card */}
        <div className="hero-featured-card glass-card">
          <div className="card-badge-row">
            <span className="badge badge-gold">
              <Award size={12} /> ICONIC PIECE
            </span>
            <span className="stock-pill">Only 4 Left</span>
          </div>
          <div className="card-media">
            <img 
              src="/images/product_jacket.jpg" 
              alt="Aetheria Tactical Bomber" 
              className="teaser-thumbnail"
            />
          </div>
          <div className="card-info">
            <span className="teaser-category">Outerwear & Jackets</span>
            <h4 className="teaser-name">Aetheria Tactical Bomber</h4>
            <div className="teaser-price-row">
              <span className="teaser-price">$285 USD</span>
              <span className="teaser-original">$340</span>
            </div>
            <button 
              className="btn btn-outline teaser-btn"
              onClick={handleShopNow}
            >
              SHOP PIECE
            </button>
          </div>
        </div>
      </div>

      {/* Marquee Ticker */}
      <div className="brand-ticker-bar">
        <div className="ticker-track animate-marquee">
          <span className="ticker-item">✦ RADIANT WEARS 2026</span>
          <span className="ticker-item">✦ 100% GOTS ORGANIC COTTON</span>
          <span className="ticker-item">✦ JAPANESE WATERPROOF MEMBRANE</span>
          <span className="ticker-item">✦ SOLID BRASS 24K GOLD HARDWARE</span>
          <span className="ticker-item">✦ COMPLIMENTARY EXPRESS SHIPPING</span>
          <span className="ticker-item">✦ ETHICALLY HANDCRAFTED</span>
          <span className="ticker-item">✦ RADIANT WEARS 2026</span>
          <span className="ticker-item">✦ 100% GOTS ORGANIC COTTON</span>
          <span className="ticker-item">✦ JAPANESE WATERPROOF MEMBRANE</span>
          <span className="ticker-item">✦ SOLID BRASS 24K GOLD HARDWARE</span>
          <span className="ticker-item">✦ COMPLIMENTARY EXPRESS SHIPPING</span>
          <span className="ticker-item">✦ ETHICALLY HANDCRAFTED</span>
        </div>
      </div>
    </section>
  );
};
