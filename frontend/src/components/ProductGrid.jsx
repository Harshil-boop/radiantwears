import React, { useMemo } from 'react';
import { PRODUCTS } from '../data/products';
import { useShop } from '../context/ShopContext';
import { ProductCard } from './ProductCard';
import { CategoryPills } from './CategoryPills';
import { SlidersHorizontal, ArrowUpDown, Search, RotateCcw } from 'lucide-react';

export const ProductGrid = () => {
  const {
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    maxPriceFilter,
    setMaxPriceFilter,
    formatPrice
  } = useShop();

  // Filtered and Sorted Products
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter(p => {
      // Category Match
      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

      // Search Query Match
      const matchesSearch = searchQuery
        ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.tag.toLowerCase().includes(searchQuery.toLowerCase())
        : true;

      // Price Match
      const matchesPrice = p.price <= maxPriceFilter;

      return matchesCategory && matchesSearch && matchesPrice;
    }).sort((a, b) => {
      if (sortOption === 'price-low') return a.price - b.price;
      if (sortOption === 'price-high') return b.price - a.price;
      if (sortOption === 'rating') return b.rating - a.rating;
      if (sortOption === 'reviews') return b.reviewsCount - a.reviewsCount;
      return 0; // Featured default
    });
  }, [selectedCategory, searchQuery, sortOption, maxPriceFilter]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortOption('featured');
    setMaxPriceFilter(400);
  };

  return (
    <section id="catalog" className="catalog-section">
      <div className="container">
        {/* Section Header */}
        <div className="section-header text-center">
          <span className="section-eyebrow">CURATED SILHOUETTES</span>
          <h2 className="section-title">THE RADIANT WARDROBE</h2>
          <p className="section-description">
            Explore meticulously tailored streetwear garments built from organic heavyweight textiles, technical weatherproof membranes, and architectural cuts.
          </p>
        </div>

        {/* Category Pills */}
        <CategoryPills />

        {/* Filters & Sorting Controls Bar */}
        <div className="catalog-controls-bar glass-card">
          {/* Active Results Count */}
          <div className="results-count-group">
            <span className="count-number">{filteredProducts.length}</span>
            <span className="count-label">
              {filteredProducts.length === 1 ? 'Piece Available' : 'Pieces Available'}
            </span>
            {searchQuery && (
              <span className="search-tag-pill">
                Query: "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="remove-tag-btn">×</button>
              </span>
            )}
          </div>

          {/* Right Controls */}
          <div className="controls-right-group">
            {/* Price Filter Slider */}
            <div className="price-slider-group">
              <label htmlFor="price-range" className="slider-label">
                <span>Max Price:</span>
                <strong>{formatPrice(maxPriceFilter)}</strong>
              </label>
              <input
                id="price-range"
                type="range"
                min="50"
                max="400"
                step="10"
                value={maxPriceFilter}
                onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                className="custom-range-slider"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="sort-dropdown-group">
              <ArrowUpDown size={15} className="sort-icon" />
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="sort-select"
                aria-label="Sort products"
              >
                <option value="featured">Featured Collection</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Customer Rating</option>
                <option value="reviews">Most Reviewed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="empty-catalog-state glass-card">
            <Search size={48} className="empty-icon" />
            <h3 className="empty-title">No Silhouettes Matched</h3>
            <p className="empty-desc">
              We couldn't find any pieces matching your current filters or search criteria.
            </p>
            <button className="btn btn-primary" onClick={handleResetFilters}>
              <RotateCcw size={16} />
              <span>RESET ALL FILTERS</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
