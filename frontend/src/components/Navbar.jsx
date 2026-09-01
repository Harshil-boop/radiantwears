import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext';
import { 
  ShoppingBag, 
  Heart, 
  Search, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Sparkles, 
  ChevronDown,
  Percent,
  Check
} from 'lucide-react';
import { CURRENCIES } from '../data/products';

export const Navbar = () => {
  const {
    theme,
    toggleTheme,
    currency,
    setCurrency,
    cartItemCount,
    cartSubtotal,
    formatPrice,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    searchQuery,
    setSearchQuery,
    isSearchOpen,
    setIsSearchOpen,
    setSelectedCategory,
    addToast
  } = useShop();

  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCopyPromo = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    addToast(`Promo code "${code}" copied to clipboard!`, 'success');
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const navLinks = [
    { label: 'Collections', href: '#catalog', category: 'all' },
    { label: 'Outerwear', href: '#catalog', category: 'outerwear' },
    { label: 'Hoodies', href: '#catalog', category: 'hoodies' },
    { label: 'Lookbook', href: '#lookbook' },
    { label: 'Sustainability', href: '#sustainability' },
    { label: 'Reviews', href: '#reviews' }
  ];

  const handleNavClick = (link) => {
    if (link.category) {
      setSelectedCategory(link.category);
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="navbar-wrapper">
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <div className="announcement-content">
          <span className="announcement-badge">
            <Sparkles size={13} /> SUMMER '26 DROP
          </span>
          <span className="announcement-text">
            Complimentary Worldwide Express Delivery on orders over $150
          </span>
          <button 
            className="promo-chip"
            onClick={() => handleCopyPromo('RADIANT15')}
            title="Click to copy 15% discount code"
          >
            <Percent size={12} />
            <span>CODE: <strong>RADIANT15</strong> (15% OFF)</span>
            {copiedCode ? <Check size={12} color="var(--accent-emerald)" /> : null}
          </button>
        </div>
      </div>

      {/* Main Glass Navbar */}
      <nav className={`main-navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
        <div className="container nav-container">
          {/* Mobile Menu Button */}
          <button 
            className="mobile-toggle-btn"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Brand Logo */}
          <a href="#" className="brand-logo">
            <div className="logo-emblem">
              <svg viewBox="0 0 100 100" className="emblem-svg">
                <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="3" fill="none" opacity="0.4" />
                <polygon points="50,15 60,38 85,42 66,58 72,82 50,70 28,82 34,58 15,42 40,38" fill="var(--accent-gold)" />
              </svg>
            </div>
            <div className="logo-text-group">
              <span className="logo-title">RADIANT</span>
              <span className="logo-subtitle">WEARS</span>
            </div>
          </a>

          {/* Desktop Nav Links */}
          <div className="desktop-nav-links">
            {navLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.href}
                className="nav-link"
                onClick={() => handleNavClick(link)}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right Action Icons */}
          <div className="nav-actions">
            {/* Search Trigger */}
            <button 
              className="action-btn"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              title="Search catalog"
              aria-label="Search catalog"
            >
              <Search size={20} />
            </button>

            {/* Currency Selector */}
            <div className="currency-selector-wrapper">
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="currency-select"
                aria-label="Select Currency"
              >
                {Object.keys(CURRENCIES).map((cur) => (
                  <option key={cur} value={cur}>
                    {cur} ({CURRENCIES[cur].symbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Theme Toggle */}
            <button 
              className="action-btn theme-toggle-btn"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* Wishlist Button */}
            <button 
              className="action-btn wishlist-btn"
              onClick={() => setIsWishlistOpen(true)}
              title="View Wishlist"
              aria-label="View Wishlist"
            >
              <Heart size={20} />
              {wishlist.length > 0 && (
                <span className="count-badge wishlist-badge">{wishlist.length}</span>
              )}
            </button>

            {/* Cart Button */}
            <button 
              className="cart-trigger-btn"
              onClick={() => setIsCartOpen(true)}
              title="Open Shopping Cart"
              aria-label="Open Shopping Bag"
            >
              <div className="cart-icon-wrap">
                <ShoppingBag size={19} />
                {cartItemCount > 0 && (
                  <span className="count-badge cart-badge">{cartItemCount}</span>
                )}
              </div>
              <span className="cart-total-text">
                {cartSubtotal > 0 ? formatPrice(cartSubtotal) : 'BAG'}
              </span>
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {isSearchOpen && (
          <div className="search-expand-bar animate-fade-in">
            <div className="container search-container">
              <Search size={20} className="search-icon-inside" />
              <input 
                type="text" 
                placeholder="Search jackets, hoodies, tees, knitwear, trousers..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
                autoFocus
              />
              {searchQuery && (
                <button 
                  className="clear-search-btn"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={16} />
                </button>
              )}
              <button 
                className="close-search-btn"
                onClick={() => setIsSearchOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Mobile Dropdown Navigation */}
        {isMobileMenuOpen && (
          <div className="mobile-menu-drawer animate-fade-in">
            <div className="mobile-links-list">
              {navLinks.map((link, idx) => (
                <a
                  key={idx}
                  href={link.href}
                  className="mobile-nav-link"
                  onClick={() => handleNavClick(link)}
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mobile-menu-footer">
              <div className="mobile-currency-row">
                <span>Currency:</span>
                <select 
                  value={currency} 
                  onChange={(e) => setCurrency(e.target.value)}
                  className="currency-select"
                >
                  {Object.keys(CURRENCIES).map((cur) => (
                    <option key={cur} value={cur}>
                      {CURRENCIES[cur].label}
                    </option>
                  ))}
                </select>
              </div>
              <button 
                className="btn btn-outline" 
                style={{ width: '100%', marginTop: '1rem' }}
                onClick={toggleTheme}
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                {theme === 'dark' ? 'Light Luxury Mode' : 'Obsidian Dark Mode'}
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
