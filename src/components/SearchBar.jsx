// src/components/SearchBar.jsx
import React, { useState, useEffect } from 'react';

const SearchBar = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch({
        query: searchTerm,
        category: 'ALL', // Managed externally by ProductList's dynamic category pills
        minPrice,
        maxPrice,
        inStock: inStockOnly,
        sortBy
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, minPrice, maxPrice, inStockOnly, sortBy]);

  const handleClearAll = () => {
    setSearchTerm('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSortBy('');
  };

  const hasActiveFilters = searchTerm || minPrice || maxPrice || inStockOnly || sortBy;

  return (
    <div className="bg-white p-4 rounded-2xl shadow-xl border border-gray-100 mb-8 space-y-4 transition-all">
      {/* Search Input & Advanced Filters Toggle */}
      <div className="flex flex-col sm:flex-row gap-3">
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
            placeholder="Search catalog by name, brand, or SKU..."
            className="w-full pl-11 pr-4 py-3 bg-gray-50/80 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white font-medium transition-all"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-all ${
              showAdvanced || (minPrice || maxPrice || inStockOnly || sortBy)
                ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm'
                : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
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
              className="px-4 py-3 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold rounded-xl transition-colors whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Advanced Filters Drawer */}
      {showAdvanced && (
        <div className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fadeIn">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Price Range ($)</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-indigo-600"
              />
              <span className="text-gray-400">-</span>
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Sort Catalog</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 font-medium focus:outline-none focus:border-indigo-600"
            >
              <option value="">Featured / Default</option>
              <option value="price_asc">Price: Low to High ⬆️</option>
              <option value="price_desc">Price: High to Low ⬇️</option>
            </select>
          </div>

          <div className="flex items-center justify-start sm:justify-end pt-3 sm:pt-5">
            <label className="relative flex items-center gap-2.5 cursor-pointer select-none bg-gray-50 px-3 py-2 rounded-lg border border-gray-200/80">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
              />
              <span className="text-xs font-bold text-gray-700">In-Stock Only 📦</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchBar;