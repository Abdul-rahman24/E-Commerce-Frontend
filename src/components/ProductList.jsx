// src/components/ProductList.jsx
import React, { useState, useEffect } from 'react';
import { fetchProducts, addToCart, searchCatalog } from '../services/api';
import SearchBar from './SearchBar'; // 1. IMPORT SEARCH BAR

const ProductList = ({ onAddToCartSuccess }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState('');
  
  // 💡 NEW STATE TO TRACK ACTIVE FILTERING
  const [isFiltering, setIsFiltering] = useState(false);

  // Load default full catalog
  const loadInitialProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProducts();
      const productArray = data?.data || data?.products || (Array.isArray(data) ? data : []);
      setProducts(productArray);
    } catch (err) {
      setError("Failed to load catalog from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialProducts();
  }, []);

  // 💡 UPGRADED HANDLER: Receives full filter object from SearchBar!
  const handleCatalogSearch = async (filters) => {
    const { query, category, minPrice, maxPrice, inStock, sortBy } = filters;

    // If all filters are completely empty, load initial catalog from Product Service
    if (!query.trim() && category === 'ALL' && !minPrice && !maxPrice && !inStock && !sortBy) {
      setIsFiltering(false);
      await loadInitialProducts();
      return;
    }

    setIsFiltering(true);
    setLoading(true);
    try {
      // Send filters to AWS Search Lambda
      const results = await searchCatalog(filters);
      setProducts(results);
    } catch (err) {
      console.error("Search failed:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId) => {
    setAddingId(productId);
    setError('');
    try {
      const res = await addToCart(productId, 1);
      if (res && res.error) {
        throw new Error(res.error);
      }
      if (onAddToCartSuccess) {
        onAddToCartSuccess();
      }
    } catch (err) {
      setError(err.message || "Could not add item to cart.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-extrabold text-gray-900">Explore Catalog</h1>
        {isFiltering && (
          <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-200 animate-pulse">
            ⚡ Powered by AWS Search Lambda
          </span>
        )}
      </div>

      {/* 💡 RENDER THE INTERACTIVE SEARCH BAR */}
      <SearchBar onSearch={handleCatalogSearch} />

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm font-medium">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl shadow-sm border border-gray-200">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No matching products found</h3>
          <p className="mt-1 text-sm text-gray-500">Try adjusting your keyword search or category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => {
            const id = product.product_id || product.productId || product.id;
            const price = Number(product.price || 0).toFixed(2);
            const stock = product.available_quantity || product.stock || product.quantity || 10;

            return (
              <div key={id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-200 overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="h-48 bg-gray-100 flex items-center justify-center relative">
                    <span className="text-gray-400 font-bold text-xl">PRODUCT IMAGE</span>
                    {product.category && (
                      <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded text-[10px] font-bold text-gray-700 shadow-sm uppercase tracking-wider">
                        {product.category}
                      </span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 truncate">{product.name}</h3>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2 min-h-[40px]">
                      {product.description || "High-quality item engineered for reliability and daily performance."}
                    </p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-2xl font-extrabold text-gray-900">${price}</span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${
                        stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {stock > 0 ? `In Stock (${stock})` : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <button
                    onClick={() => handleAddToCart(id)}
                    disabled={addingId === id || stock <= 0}
                    className="w-full py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 transition-all flex justify-center items-center"
                  >
                    {addingId === id ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Adding...
                      </span>
                    ) : (
                      'Add to Cart 🛒'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductList;