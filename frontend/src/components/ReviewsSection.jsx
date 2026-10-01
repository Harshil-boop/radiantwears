import React from 'react';
import { TESTIMONIALS, PRESS_LOGOS } from '../data/products';
import { Star, Quote, CheckCircle2, Award } from 'lucide-react';

export const ReviewsSection = () => {
  return (
    <section id="reviews" className="reviews-section">
      <div className="container">
        {/* Press Quotes Row */}
        <div className="press-quotes-grid">
          {PRESS_LOGOS.map((press, idx) => (
            <div key={idx} className="press-quote-card glass-card">
              <span className="press-brand-title">{press.name}</span>
              <p className="press-quote-text">{press.quote}</p>
            </div>
          ))}
        </div>

        {/* Section Header */}
        <div className="section-header section-header--left" style={{ marginTop: '2.5rem' }}>
          <div className="rating-overview-badge badge badge-gold">
            <Star size={14} fill="var(--accent-gold)" color="var(--accent-gold)" />
            <span>4.9 RATED ACROSS 2,400+ PATRONS</span>
          </div>
          <h2 className="section-title">VOICES OF THE RADIANT</h2>
          <p className="section-description">
            Read verified experiences from collectors, designers, and stylists who wear Radiant Wears worldwide.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="testimonial-card glass-card">
              <div className="testimonial-top">
                <div className="stars-row">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star 
                      key={i} 
                      size={15} 
                      fill="var(--accent-gold)" 
                      color="var(--accent-gold)" 
                    />
                  ))}
                </div>
                <span className="verified-chip">
                  <CheckCircle2 size={13} color="var(--accent-emerald)" />
                  Verified Buyer
                </span>
              </div>

              <p className="testimonial-comment">"{t.comment}"</p>

              <div className="testimonial-footer">
                <div className="user-avatar-initial">
                  {t.name.charAt(0)}
                </div>
                <div className="user-info">
                  <strong className="user-name">{t.name}</strong>
                  <span className="user-role">{t.role}</span>
                  <span className="user-item">{t.item}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
