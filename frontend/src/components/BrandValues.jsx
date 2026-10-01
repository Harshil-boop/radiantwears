import React from 'react';
import { Leaf, ShieldCheck, Sparkles, RefreshCw, Feather, Award } from 'lucide-react';

export const BrandValues = () => {
  const pillars = [
    {
      icon: <Leaf size={28} color="var(--accent-gold)" />,
      title: '100% Organic & Traceable',
      description: 'GOTS-certified combed organic cotton, cruelty-free silk, and regenerated Japanese nylon sourced directly from certified ethical mills.'
    },
    {
      icon: <Award size={28} color="var(--accent-gold)" />,
      title: 'Heavyweight Master Craft',
      description: 'Up to 520 GSM French terry fleece, solid brass 24k gold-dipped hardware, and reinforced double-needle construction built to outlast trends.'
    },
    {
      icon: <RefreshCw size={28} color="var(--accent-gold)" />,
      title: 'Zero-Waste Luxury Packaging',
      description: 'Every order arrives in bespoke biodegradable garment pouches made from organic cassava starch and recyclable unbleached craft boxes.'
    },
    {
      icon: <ShieldCheck size={28} color="var(--accent-gold)" />,
      title: 'Lifetime Silhouette Promise',
      description: 'We stand unconditionally behind our stitching. Complimentary hardware replacements and stitch repair coverage on all signature garments.'
    }
  ];

  return (
    <section id="sustainability" className="sustainability-section">
      <div className="container">
        <div className="section-header section-header--left">
          <span className="section-eyebrow">OUR PILLARS</span>
          <h2 className="section-title">THE RADIANT STANDARD</h2>
          <p className="section-description">
            Luxury without compromise. We bridge visionary streetwear aesthetics with rigorous environmental stewardship and timeless durability.
          </p>
        </div>

        <div className="pillars-grid">
          {pillars.map((pillar, idx) => (
            <div key={idx} className="pillar-card glass-card">
              <div className="pillar-icon-box">
                {pillar.icon}
              </div>
              <h3 className="pillar-title">{pillar.title}</h3>
              <p className="pillar-desc">{pillar.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
