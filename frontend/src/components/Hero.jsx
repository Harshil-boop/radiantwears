import React, { useState, useRef } from 'react';
import { Gamepad2, Sparkles, ArrowRight, Zap, ShieldCheck, Flame, Eye, Layers, Crosshair, Cpu, Activity, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export const Hero = () => {
  const { setSelectedCategory, chromaMode, setChromaMode } = useShop();
  const [activeVisualMode, setActiveVisualMode] = useState('character'); // 'character' or 'garment'
  const [neonOverdrive, setNeonOverdrive] = useState(false);

  // Video playback states
  const [isCharPlaying, setIsCharPlaying] = useState(true);
  const [isCharMuted, setIsCharMuted] = useState(true);
  const charVideoRef = useRef(null);

  const [isArmorPlaying, setIsArmorPlaying] = useState(true);
  const [isArmorMuted, setIsArmorMuted] = useState(true);
  const armorVideoRef = useRef(null);

  const toggleCharPlay = (e) => {
    e.stopPropagation();
    if (charVideoRef.current) {
      if (charVideoRef.current.paused) {
        charVideoRef.current.play();
        setIsCharPlaying(true);
      } else {
        charVideoRef.current.pause();
        setIsCharPlaying(false);
      }
    }
  };

  const toggleCharMute = (e) => {
    e.stopPropagation();
    if (charVideoRef.current) {
      charVideoRef.current.muted = !isCharMuted;
      setIsCharMuted(!isCharMuted);
    }
  };

  const toggleArmorPlay = (e) => {
    e.stopPropagation();
    if (armorVideoRef.current) {
      if (armorVideoRef.current.paused) {
        armorVideoRef.current.play();
        setIsArmorPlaying(true);
      } else {
        armorVideoRef.current.pause();
        setIsArmorPlaying(false);
      }
    }
  };

  const toggleArmorMute = (e) => {
    e.stopPropagation();
    if (armorVideoRef.current) {
      armorVideoRef.current.muted = !isArmorMuted;
      setIsArmorMuted(!isArmorMuted);
    }
  };

  const chromaOptions = [
    { id: 'marigold', label: 'MARIGOLD GLOW', color: '#f59e0b' },
    { id: 'silver', label: 'ICE SILVER', color: '#dbe4ee' },
    { id: 'aubergine', label: 'DEEP AUBERGINE', color: '#8b3fb0' },
    { id: 'amber', label: 'SOLAR AMBER', color: '#ea580c' },
    { id: 'spectrum', label: 'CHROMA RGB', isSpectrum: true }
  ];

  const handleShopNow = () => {
    setSelectedCategory('all');
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleQuickDeploy = (cat) => {
    setSelectedCategory(cat);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="hero-section full-screen-hero gamer-hero-theme">
      {/* Background Ambience & Cyber Floor */}
      <div className="hero-cyber-ambience">
        <div className="cyber-grid-floor"></div>
        <div className={`cyber-radial-aura ${neonOverdrive ? 'aura-overdrive' : ''}`}></div>
      </div>

      <div className="hero-full-container">
        <div className="hero-stage-grid">
          
          {/* Left Column: Minimal Punchy Gaming Content */}
          <div className="hero-content-col animate-fade-in">
            {/* Gamer Badge Pill */}
            <div className="hero-badge-pill gamer-badge">
              <span className="live-radar-beacon"></span>
              <Gamepad2 size={14} />
              <span>PLAYER ONE READY // ESPORTS LOADOUT 2099</span>
            </div>

            {/* Punchy Gaming Title with Glowing Gradient */}
            <h1 className="hero-title">
              PRO ESPORTS GEAR.<br />
              <span className="hero-neon-gradient">CHROMA RGB DRIP.</span>
            </h1>

            {/* Short Minimal Subtitle */}
            <p className="hero-subtitle">
              Tournament-grade 520 GSM ballistic weaves, anti-sweat CoolMax membranes, and fiber-optic RGB gaming streetwear.
            </p>

            {/* Quick Tactical Loadout Buttons */}
            <div className="hero-quick-chips">
              <span className="quick-chip-label">QUICK DEPLOY:</span>
              <button onClick={() => handleQuickDeploy('outerwear')} className="hero-chip-btn">
                <Zap size={12} />
                <span>OUTERWEAR</span>
              </button>
              <button onClick={() => handleQuickDeploy('hoodies')} className="hero-chip-btn">
                <Flame size={12} />
                <span>HOODIES</span>
              </button>
              <button onClick={() => handleQuickDeploy('all')} className="hero-chip-btn">
                <Crosshair size={12} />
                <span>ALL LOOT</span>
              </button>
            </div>

            {/* Main Action Buttons */}
            <div className="hero-actions">
              <button className="btn btn-primary hero-btn hero-btn-glow" onClick={handleShopNow}>
                <span className="btn-laser-glimmer"></span>
                <span>DEPLOY INVENTORY</span>
                <ArrowRight size={17} />
              </button>
              <a href="#lookbook" className="btn btn-secondary hero-btn">
                <span>BATTLE LOADOUTS</span>
              </a>
            </div>

            {/* Live Gamer HUD Stats Bar */}
            <div className="hero-metrics gamer-hud-bar">
              <div className="metric-item">
                <Activity size={15} color="var(--anime-emerald)" />
                <strong>HP: 100/100</strong>
              </div>
              <div className="metric-item">
                <ShieldCheck size={15} color="var(--anime-magenta)" />
                <strong>ARMOR: 990 DEF</strong>
              </div>
              <div className="metric-item">
                <Cpu size={15} color="var(--anime-cyan)" />
                <strong>FPS: 240 // SYNCED</strong>
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Floating Gamer & Legendary Gear Hologram */}
          <div className="hero-visual-col">
            <div className="floating-showcase-container gamer-terminal-frame">
              
              {/* Interactive Chroma & Viewport Bar */}
              <div className="floating-controls-bar">
                <div className="mode-toggle-group">
                  <button 
                    className={`mode-btn ${activeVisualMode === 'character' ? 'active' : ''}`}
                    onClick={() => setActiveVisualMode('character')}
                  >
                    <Gamepad2 size={13} />
                    <span>PLAYER ONE</span>
                  </button>
                  <button 
                    className={`mode-btn ${activeVisualMode === 'garment' ? 'active' : ''}`}
                    onClick={() => setActiveVisualMode('garment')}
                  >
                    <Layers size={13} />
                    <span>CHROMA ARMOR</span>
                  </button>
                </div>
              </div>

              {/* Real-time Chroma RGB Profile Switcher */}
              <div className="chroma-profile-bar">
                <span className="chroma-title">CHROMA LIGHTING:</span>
                <div className="chroma-buttons">
                  {chromaOptions.map(opt => (
                    <button
                      key={opt.id}
                      className={`chroma-btn ${chromaMode === opt.id ? 'active' : ''}`}
                      onClick={() => setChromaMode && setChromaMode(opt.id)}
                      title={`Switch to ${opt.label} lighting`}
                    >
                      <span 
                        className={`chroma-color-dot ${opt.isSpectrum ? 'dot-spectrum' : ''}`} 
                        style={!opt.isSpectrum ? { backgroundColor: opt.color } : {}}
                      />
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dual Floating Cards Stage */}
              <div className="floating-stage-viewport">
                
                {/* 1. Floating Gaming Pro Character Card */}
                <div 
                  className={`floating-card floating-character-card gamer-card-effect ${activeVisualMode === 'character' ? 'card-focused' : 'card-subdued'} ${neonOverdrive ? 'glow-overdrive' : ''}`}
                  onClick={() => setActiveVisualMode('character')}
                >
                  <div className="floating-corner corner-tl"></div>
                  <div className="floating-corner corner-tr"></div>
                  <div className="floating-corner corner-bl"></div>
                  <div className="floating-corner corner-br"></div>
                  
                  {/* Video HUD Control Toolbar */}
                  <div className="video-hud-toolbar" onClick={(e) => e.stopPropagation()}>
                    <button 
                      className="video-hud-btn" 
                      onClick={toggleCharPlay}
                      title={isCharPlaying ? 'Pause video' : 'Play video'}
                      aria-label={isCharPlaying ? 'Pause video' : 'Play video'}
                    >
                      {isCharPlaying ? <Pause size={12} /> : <Play size={12} />}
                    </button>
                    <button 
                      className="video-hud-btn" 
                      onClick={toggleCharMute}
                      title={isCharMuted ? 'Unmute audio' : 'Mute audio'}
                      aria-label={isCharMuted ? 'Unmute audio' : 'Mute audio'}
                    >
                      {isCharMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    </button>
                  </div>

                  <video 
                    ref={charVideoRef}
                    src="/videos/Sakai.mp4" 
                    autoPlay 
                    loop 
                    muted={isCharMuted} 
                    playsInline 
                    className="floating-video"
                    onPlay={() => setIsCharPlaying(true)}
                    onPause={() => setIsCharPlaying(false)}
                  />
                  <div className="laser-scan-line"></div>

                  {/* Floating Gamer HUD Tags */}
                  <div className="float-badge badge-top">
                    <span className="dot-pulse"></span>
                    <span>PLAYER ONE: SAKAI</span>
                  </div>

                  <div className="float-badge badge-bottom">
                    <span>RANK 1 RADIANT // ESPORTS HOODIE</span>
                  </div>
                </div>

                {/* 2. Floating Legendary Gaming Armor Card */}
                <div 
                  className={`floating-card floating-garment-card gamer-card-effect ${activeVisualMode === 'garment' ? 'card-focused' : 'card-subdued'} ${neonOverdrive ? 'glow-overdrive' : ''}`}
                  onClick={() => setActiveVisualMode('garment')}
                >
                  <div className="floating-corner corner-tl"></div>
                  <div className="floating-corner corner-tr"></div>
                  <div className="floating-corner corner-bl"></div>
                  <div className="floating-corner corner-br"></div>

                  {/* Video HUD Control Toolbar (Magenta) */}
                  <div className="video-hud-toolbar magenta" onClick={(e) => e.stopPropagation()}>
                    <button 
                      className="video-hud-btn" 
                      onClick={toggleArmorPlay}
                      title={isArmorPlaying ? 'Pause video' : 'Play video'}
                      aria-label={isArmorPlaying ? 'Pause video' : 'Play video'}
                    >
                      {isArmorPlaying ? <Pause size={12} /> : <Play size={12} />}
                    </button>
                    <button 
                      className="video-hud-btn" 
                      onClick={toggleArmorMute}
                      title={isArmorMuted ? 'Unmute audio' : 'Mute audio'}
                      aria-label={isArmorMuted ? 'Unmute audio' : 'Mute audio'}
                    >
                      {isArmorMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    </button>
                  </div>

                  <video 
                    ref={armorVideoRef}
                    src="/videos/spiderman_credits.mp4"
                    autoPlay 
                    loop 
                    muted={isArmorMuted} 
                    playsInline 
                    className="floating-video"
                    onPlay={() => setIsArmorPlaying(true)}
                    onPause={() => setIsArmorPlaying(false)}
                  >
                    <source src="/videos/spiderman_credits.mp4" type="video/mp4" />
                    <source src={encodeURI('/videos/Spiderman credits .mp4')} type="video/mp4" />
                  </video>
                  <div className="laser-scan-line"></div>

                  <div className="float-badge badge-top">
                    <span className="dot-pulse magenta"></span>
                    <span>DEFENSE 990 // LEVEL 99</span>
                  </div>

                  <div className="float-badge badge-bottom">
                    <span>CHROMA SUIT ACTIVE</span>
                  </div>
                </div>

              </div>

              {/* Bottom Holographic HUD Ticker */}
              <div className="floating-hud-footer">
                <div className="hud-metric">
                  <span className="hud-title">BATTLESTATION LINK</span>
                  <span className="hud-val">ONLINE // 240 FPS</span>
                </div>
                <div className="hud-waveform">
                  <span className="wave-bar w1"></span>
                  <span className="wave-bar w2"></span>
                  <span className="wave-bar w3"></span>
                  <span className="wave-bar w4"></span>
                  <span className="wave-bar w5"></span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Marquee Ticker */}
      <div className="brand-ticker-bar gamer-ticker">
        <div className="ticker-track animate-marquee">
          <span className="ticker-item">✦ RADIANT WEARS // PRO ESPORTS APPAREL</span>
          <span className="ticker-item">✦ LEVEL 99 CHROMA RGB HOODIES</span>
          <span className="ticker-item">✦ 520 GSM BALLISTIC WEAVE // ANTI-SWEAT COOLMAX</span>
          <span className="ticker-item">✦ TOURNAMENT MYTHIC LOOT DROPS</span>
          <span className="ticker-item">✦ UNLOCK VIP CLAN PASS (25% XP BONUS)</span>
          <span className="ticker-item">✦ COMPLIMENTARY EXPRESS DISPATCH</span>
          <span className="ticker-item">✦ RADIANT WEARS // PRO ESPORTS APPAREL</span>
          <span className="ticker-item">✦ LEVEL 99 CHROMA RGB HOODIES</span>
          <span className="ticker-item">✦ 520 GSM BALLISTIC WEAVE // ANTI-SWEAT COOLMAX</span>
        </div>
      </div>
    </section>
  );
};
