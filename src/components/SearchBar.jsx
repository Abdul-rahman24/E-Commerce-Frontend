// src/components/SearchBar.jsx
import React, { useState, useEffect } from 'react';

const CATEGORIES = [
  { id: 'ALL', label: '🌟 All Products' },
  { id: 'Electronics', label: '💻 Electronics' },
  { id: 'Travel', label: '🎒 Travel & Bags' },
  { id: 'Home', label: '☕ Home & Kitchen' },
  { id: 'Fashion', label: '👕 Fashion' }
];

const SearchBar = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Debounced search trigger for all filter combinations
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch({
        query: searchTerm,
        category: selectedCategory,
        minPrice,
        maxPrice,
        inStock: inStockOnly,
        sortBy
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, selectedCategory, minPrice, maxPrice, inStockOnly, sortBy]);

  const handleClearAll = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('');
  };

  const hasActiveFilters = searchTerm || selectedCategory !== 'ALL' || minPrice || maxPrice || inStockOnly || sortBy;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8 space-y-4 transition-all">
      {/* Search Input & Advanced Toggle Button */}
      <div className="flex gap-3">
        <div className="relative flex-1 flex items-center">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products (e.g., Skybags, Coffee Maker, Philips)..."
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent font-medium"
          />
        </div>

        {/* Filter Toggle Button */}
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className={`px-4 py-3 rounded-lg text-xs font-bold flex items-center gap-2 border transition-colors ${
            showAdvanced || (minPrice || maxPrice || inStockOnly || sortBy)
              ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          <span>⚙️ Filters</span>
          {(minPrice || maxPrice || inStockOnly || sortBy) && (
            <span className="bg-indigo-600 text-white rounded-full w-2 h-2 inline-block"></span>
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={handleClearAll}
            className="px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold rounded-lg transition-colors whitespace-nowrap"
          >
            Reset All
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Category:</span>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
              selectedCategory === cat.id
                ? 'bg-indigo-600 text-white shadow-indigo-500/20 shadow-md scale-105'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 💡 ADVANCED FILTERS DRAWER */}
      {showAdvanced && (
        <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fadeIn">
          {/* Price Range */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase">Price Range ($)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-3 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs text-gray-800"
              />
              <span className="text-gray-400">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs text-gray-800"
              />
            </div>
          </div>

          {/* Sort By */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase">Sort Products</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-1.5 bg-gray-50 border border-gray-300 rounded text-xs text-gray-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-600"
            >
              <option value="">Featured / Default</option>
              <option value="price_asc">Price: Low to High ⬆️</option>
              <option value="price_desc">Price: High to Low ⬇️</option>
            </select>
          </div>

          {/* In Stock Toggle */}
          <div className="flex items-center justify-start sm:justify-end pt-3 sm:pt-4">
            <label className="relative flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
              />
              <span className="text-xs font-bold text-gray-700">In-Stock Items Only 📦</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;