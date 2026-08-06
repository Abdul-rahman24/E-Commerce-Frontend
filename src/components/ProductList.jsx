// src/components/ProductList.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { fetchProducts, addToCart, searchCatalog } from '../services/api';
import SearchBar from './SearchBar';

const ProductList = ({ onAddToCartSuccess, onProductClick }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  
  // Slider State
  const [currentSlide, setCurrentSlide] = useState(0);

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

  const featuredProducts = useMemo(() => products.slice(0, 3), [products]);

  // Auto-play slider logic
  useEffect(() => {
    if (featuredProducts.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % featuredProducts.length);
    }, 5000); // Changes every 5 seconds
    return () => clearInterval(timer);
  }, [featuredProducts.length]);

  const extractRealStock = (p) => {
    if (!p) return 0;
    return Math.round(Number(
      p.availableQuantity ?? p.available_quantity ?? p.attributes?.availableQuantity ?? p.attributes?.stock ?? p.stock ?? p.quantity ?? 0
    ));
  };

  const dynamicCategories = useMemo(() => {
    const allCategories = products.map(p => p.category).filter(Boolean);
    return ['ALL', ...new Set(allCategories)];
  }, [products]);

  const displayedProducts = useMemo(() => {
    if (activeCategory === 'ALL') return products;
    return products.filter(p => p.category && p.category.toUpperCase() === activeCategory.toUpperCase());
  }, [products, activeCategory]);

  const handleCatalogSearch = async (filters) => {
    const { query, category, minPrice, maxPrice, inStock, sortBy } = filters;
    if (!query.trim() && category === 'ALL' && !minPrice && !maxPrice && !inStock && !sortBy) {
      setActiveCategory('ALL');
      await loadInitialProducts();
      return;
    }
    setLoading(true);
    try {
      const results = await searchCatalog(filters);
      setProducts(results);
    } catch (err) {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (e, productId) => {
    e.stopPropagation();
    setAddingId(productId);
    setError('');
    try {
      const res = await addToCart(productId, 1);
      if (res && res.error) throw new Error(res.error);
      if (onAddToCartSuccess) onAddToCartSuccess();
    } catch (err) {
      setError(err.message || "Could not add item to cart.");
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white">
      
      {/* Promotional Strip */}
      <div className="bg-slate-950 text-white text-[11px] font-bold py-2.5 px-4 text-center tracking-wide flex items-center justify-center gap-2 border-b border-slate-800 shadow-inner">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
        <span className="text-amber-400 font-extrabold">FESTIVE SALE LIVE:</span>
        <span className="text-slate-300">UP TO 20% OFF + FREE SAME-DAY DELIVERY IN CHENNAI</span>
      </div>

      {/* 💡 NEW: Full Width Auto-Playing Slider for Trending Products */}
      {!loading && featuredProducts.length > 0 && (
        <div className="relative w-full h-[60vh] min-h-[450px] bg-slate-900 overflow-hidden group">
          {featuredProducts.map((fp, idx) => {
            const isActive = idx === currentSlide;
            const img = (fp.images && fp.images[0]) || fp.image_url || fp.image || fp.attributes?.image_url;
            return (
              <div 
                key={fp.product_id || idx} 
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
              >
                {/* Background Image with Blur/Dark Overlay */}
                <div className="absolute inset-0 bg-black/60 z-10"></div>
                {img && <img src={img} alt="Background" className="absolute inset-0 w-full h-full object-cover blur-xl opacity-50 scale-110" />}
                
                {/* Content Container */}
                <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col md:flex-row items-center justify-between gap-8 py-12">
                  <div className="flex-1 text-left md:pr-12">
                    <span className="inline-block px-3 py-1 bg-amber-500 text-slate-900 text-[10px] font-black tracking-widest uppercase rounded-full mb-4 shadow-lg shadow-amber-500/20">
                      🔥 Trending Now
                    </span>
                    <h2 className="text-4xl md:text-6xl font-black text-white leading-tight mb-4 drop-shadow-lg">
                      {fp.name}
                    </h2>
                    <p className="text-slate-300 text-sm md:text-base mb-8 line-clamp-2 max-w-xl">
                      {fp.description || "Experience the next generation of premium tech, engineered for ultimate performance and reliability."}
                    </p>
                    <div className="flex items-center gap-6">
                      <button 
                        onClick={() => onProductClick && onProductClick(fp)}
                        className="px-8 py-4 bg-white hover:bg-slate-100 text-slate-900 font-black text-sm rounded-full shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 transition-all"
                      >
                        Shop Now →
                      </button>
                      <div className="text-white">
                        <span className="text-sm font-medium text-slate-400 line-through mr-2">
                          ${(Number(fp.price) * 1.2).toFixed(2)}
                        </span>
                        <span className="text-2xl font-black text-amber-400">
                          ${Number(fp.price).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Hero Image */}
                  <div className="flex-1 h-full flex items-center justify-center p-8 hidden md:flex">
                    {img && (
                      <img 
                        src={img} 
                        alt={fp.name} 
                        className="max-h-[400px] w-auto object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform hover:scale-110 transition-transform duration-700" 
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Slider Indicators */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2">
            {featuredProducts.map((_, idx) => (
              <button 
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${currentSlide === idx ? 'w-8 bg-amber-500' : 'w-2 bg-white/40 hover:bg-white/70'}`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Search Bar Strip */}
      <div className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
             <SearchBar onSearch={handleCatalogSearch} />
         </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 relative z-20">
        
        {/* Category Navigation */}
        <div className="bg-white rounded-2xl shadow-sm p-2.5 mb-10 flex items-center space-x-2 overflow-x-auto border border-slate-200 scrollbar-none">
          <span className="text-[11px] font-black text-slate-400 uppercase ml-3 mr-2 tracking-wider whitespace-nowrap flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
            Filter
          </span>
          {dynamicCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                activeCategory === cat 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                : 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-8 bg-red-50 border border-red-200 p-4 rounded-2xl text-red-700 text-xs font-bold flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2"><span className="text-base">⚠️</span><span>{error}</span></div>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700">✕</button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col justify-center items-center py-36 space-y-4">
            <div className="relative flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600/20 border-t-indigo-600"></div>
            </div>
            <span className="text-slate-500 font-bold text-xs tracking-widest uppercase animate-pulse">Loading Catalog...</span>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-200 max-w-md mx-auto p-8">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner">🔍</div>
            <h3 className="text-base font-bold text-slate-900">No products found</h3>
            <button onClick={() => setActiveCategory('ALL')} className="mt-6 px-5 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-indigo-600 transition-all">
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 xl:gap-8">
            {displayedProducts.map((product) => {
              const id = product.product_id || product.productId || product.id;
              const priceNum = Number(product.price || 0);
              const formattedPrice = priceNum.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              // 💡 Fake MRP generation for UI aesthetics
              const fakeMrp = (priceNum * 1.2).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
              
              const stock = extractRealStock(product);
              const imageUrl = (product.images && product.images[0]) || product.image_url || product.image || product.attributes?.image_url;

              return (
                <div 
                  key={id} 
                  onClick={() => onProductClick && onProductClick(product)}
                  className="bg-white rounded-3xl border border-slate-200 hover:border-indigo-400 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col group cursor-pointer relative overflow-hidden"
                >
                  {/* Stylish Discount Badge */}
                  <div className="absolute top-4 right-4 z-10 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded shadow-sm">
                    20% OFF
                  </div>

                  {stock <= 5 && stock > 0 && (
                     <div className="absolute top-4 left-4 z-10 bg-amber-500/90 backdrop-blur-md text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full shadow-md tracking-wider flex items-center gap-1">
                       <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>Only {stock} Left
                     </div>
                  )}
                  {stock <= 0 && (
                     <div className="absolute top-4 left-4 z-10 bg-slate-800/90 backdrop-blur-md text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full shadow-md tracking-wider">Sold Out</div>
                  )}

                  <div className="h-56 bg-slate-50 p-8 flex items-center justify-center relative overflow-hidden border-b border-slate-100 group-hover:bg-indigo-50/30 transition-colors duration-500">
                    {imageUrl ? (
                      <img src={imageUrl} alt={product.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 ease-out" />
                    ) : (
                      <span className="text-slate-300 font-extrabold text-xs uppercase">No Image</span>
                    )}
                  </div>
                  
                  <div className="p-5 flex flex-col flex-grow justify-between">
                    <div>
                      <span className="text-[9px] font-black uppercase text-indigo-500 tracking-wider mb-1 block">{product.category || 'Tech'}</span>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                      
                      {/* Fake Review Stars */}
                      <div className="flex items-center gap-1 mt-2">
                        <div className="flex text-amber-400 text-[10px]">★★★★<span className="text-slate-300">★</span></div>
                        <span className="text-[10px] text-slate-400 font-medium">(42)</span>
                      </div>
                    </div>
                    
                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 line-through block font-medium leading-none mb-1">${fakeMrp}</span>
                        <span className="text-lg font-black text-slate-900 block tracking-tight leading-none">${formattedPrice}</span>
                      </div>
                      
                      <button
                        onClick={(e) => handleAddToCart(e, id)}
                        disabled={addingId === id || stock <= 0}
                        className={`h-10 w-10 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm ${
                           stock > 0 
                           ? 'bg-slate-900 text-white hover:bg-indigo-600 hover:scale-110 hover:shadow-indigo-600/30 active:scale-95' 
                           : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                        }`}
                      >
                        {addingId === id ? (
                          <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;