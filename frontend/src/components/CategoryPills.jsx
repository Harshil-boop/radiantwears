import React from 'react';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { useShop } from '../context/ShopContext';

export const CategoryPills = () => {
  const { selectedCategory, setSelectedCategory } = useShop();

  const getCount = (categoryId) => {
    if (categoryId === 'all') return PRODUCTS.length;
    return PRODUCTS.filter(p => p.category === categoryId).length;
  };

  return (
    <div className="category-pills-wrap">
      <div className="category-pills-scroll">
        {CATEGORIES.map(cat => {
          const isActive = selectedCategory === cat.id;
          const count = getCount(cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`category-pill ${isActive ? 'active' : ''}`}
            >
              <span>{cat.label}</span>
              <span className="pill-count">{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
