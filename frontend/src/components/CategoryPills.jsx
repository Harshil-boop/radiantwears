import React from 'react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { useShop } from '../context/ShopContext';

export const CategoryPills = () => {
  const { selectedCategory, setSelectedCategory } = useShop();

  const categoriesWithCount = CATEGORIES.map(cat => ({
    ...cat,
    count: cat.id === 'all'
      ? PRODUCTS.length
      : PRODUCTS.filter(p => p.category === cat.id).length
  }));

  return (
    <div className="category-pills-wrap">
      <div className="category-pills">
        {categoriesWithCount.map(cat => (
          <button
            key={cat.id}
            className={`category-pill ${selectedCategory === cat.id ? 'category-pill--active' : ''}`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            <span>{cat.label}</span>
            <span className="category-pill-count">{cat.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
