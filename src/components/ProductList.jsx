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

  const extractRealStock = (p) => {
    if (!p) return 0;
    return Math.round(Number(
      p.availableQuantity ?? 
      p.available_quantity ?? 
      p.attributes?.availableQuantity ?? 
      p.attributes?.stock ?? 
      p.stock ?? 
      p.quantity ?? 
      0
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
      console.error("Search failed:", err);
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
    <div className="bg-slate-50/60 min-h-screen pb-24 font-sans text-slate-900 selection:bg-indigo-500 selection:text-white">
      
      {/* Sleek Promotional Top Strip */}
      <div className="bg-slate-950 text-white text-[11px] font-bold py-2.5 px-4 text-center tracking-wide flex items-center justify-center gap-2 border-b border-slate-800/80 shadow-inner">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
        <span className="text-slate-300">LIMITED TIME OFFER:</span>
        <span className="text-amber-400 font-extrabold">FREE EXPRESS DELIVERY ON ORDERS OVER ₹4,999</span>
        <span className="bg-slate-800/90 text-slate-300 px-2 py-0.5 rounded-md text-[10px] font-mono border border-slate-700/50 hidden sm:inline shadow-xs">CODE: FREESHIP</span>
      </div>

      {/* Hero Banner with Ambient Lighting & Mesh Grid */}
      <div className="bg-gradient-to-b from-slate-950 via-indigo-950/90 to-slate-900 text-white relative overflow-hidden border-b border-slate-800/80 shadow-lg">
        {/* Glowing Ambient Glow Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[250px] bg-indigo-500/20 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#a5b4fc_1px,transparent_1px)] [background-size:24px_24px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-indigo-300 text-xs font-semibold mb-6 backdrop-blur-md shadow-sm">
            <span>✨ Curated Premium Essentials</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight mb-4 max-w-3xl leading-tight">
            Designed for Work, Crafted for <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-amber-300 bg-clip-text text-transparent">Lifestyle.</span>
          </h1>
          <p className="max-w-xl text-slate-300 text-sm md:text-base mb-10 font-normal leading-relaxed">
            Explore our exclusive collection of high-performance products, synchronized instantly with live stock availability.
          </p>
          <div className="w-full max-w-3xl drop-shadow-2xl">
             <SearchBar onSearch={handleCatalogSearch} />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
        
        {/* Floating Glassmorphism Category Navigation Bar */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl shadow-slate-900/5 p-2.5 mb-10 flex items-center space-x-1.5 overflow-x-auto border border-slate-200/80 scrollbar-none">
          <span className="text-[11px] font-black text-slate-400 uppercase ml-3 mr-2 tracking-wider whitespace-nowrap flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
            Filter:
          </span>
          {dynamicCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 ${
                activeCategory === cat 
                ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20 scale-100' 
                : 'bg-transparent text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-8 bg-red-50/90 backdrop-blur border border-red-200 p-4 rounded-2xl text-red-700 text-xs font-bold flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>{error}</span>
            </div>
            <button onClick={() => setError('')} className="text-red-500 hover:text-red-700 font-extrabold px-2">✕</button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col justify-center items-center py-36 space-y-4">
            <div className="relative flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600/20 border-t-indigo-600"></div>
              <div className="absolute h-4 w-4 bg-indigo-600 rounded-full animate-pulse"></div>
            </div>
            <span className="text-slate-500 font-bold text-xs tracking-widest uppercase animate-pulse">Syncing Catalog...</span>
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-24 bg-white/60 backdrop-blur rounded-3xl shadow-sm border border-slate-200/80 max-w-md mx-auto p-8">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl shadow-inner">🔍</div>
            <h3 className="text-base font-bold text-slate-900">No products match your criteria</h3>
            <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">Try tweaking your keyword filters or selecting a different category from above.</p>
            <button 
              onClick={() => setActiveCategory('ALL')} 
              className="mt-6 px-5 py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-indigo-600 shadow-md shadow-slate-900/10 transition-all active:scale-95"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          /* Sleek Responsive Grid with Elevation Shadows */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 xl:gap-8">
            {displayedProducts.map((product) => {
              const id = product.product_id || product.productId || product.id;
              
              // Localized Indian Rupee formatting (e.g. ₹1,499.00)
              const formattedPrice = Number(product.price || 0).toLocaleString('en-IN', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              });
              
              const stock = extractRealStock(product);
              const imageUrl = (product.images && product.images[0]) || product.image_url || product.image || product.attributes?.image_url;

              return (
                <div 
                  key={id} 
                  onClick={() => onProductClick && onProductClick(product)}
                  className="bg-white rounded-3xl border border-slate-200/70 hover:border-indigo-500/40 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1.5 transition-all duration-300 ease-out overflow-hidden flex flex-col group cursor-pointer relative"
                >
                  {/* Floating Status Badges */}
                  <div className="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1.5 pointer-events-none">
                    {stock <= 5 && stock > 0 && (
                       <span className="bg-amber-500/90 backdrop-blur-md text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full shadow-md tracking-wider flex items-center gap-1">
                         <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping"></span>
                         Only {stock} Left
                       </span>
                    )}
                    {stock <= 0 && (
                       <span className="bg-red-600/90 backdrop-blur-md text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-full shadow-md tracking-wider">
                         Sold Out
                       </span>
                    )}
                  </div>

                  {/* Soft Gradient Image Frame with Hover Zoom */}
                  <div className="h-56 bg-gradient-to-br from-slate-50 sm:from-slate-50/80 via-gray-50 to-indigo-50/20 p-8 flex items-center justify-center relative overflow-hidden border-b border-slate-100 group-hover:from-indigo-50/40 transition-colors duration-500">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className="w-full h-full object-contain object-center group-hover:scale-110 transition-transform duration-500 ease-out drop-shadow-sm"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    ) : (
                      <span className="text-slate-300 font-extrabold text-xs tracking-widest uppercase">No Image</span>
                    )}
                    {product.category && (
                      <span className="absolute bottom-3 right-3 bg-white/80 backdrop-blur-md px-2.5 py-1 rounded-lg text-[9px] font-extrabold text-slate-600 uppercase tracking-wider border border-white/60 shadow-xs">
                        {product.category}
                      </span>
                    )}
                  </div>
                  
                  {/* Content Structure */}
                  <div className="p-5 flex flex-col flex-grow justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 font-mono mt-1.5 flex items-center gap-1">
                        <span>SKU:</span>
                        <span className="text-slate-500 font-semibold">{product.sku || 'N/A'}</span>
                      </p>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-[9px] text-slate-400 block font-extrabold uppercase tracking-widest leading-none">Price</span>
                        <span className="text-lg font-black text-slate-900 mt-1 block tracking-tight">₹{formattedPrice}</span>
                      </div>
                      
                      <button
                        onClick={(e) => handleAddToCart(e, id)}
                        disabled={addingId === id || stock <= 0}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 shadow-xs ${
                           stock > 0 
                           ? 'bg-slate-900 text-white hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-600/25 active:scale-95' 
                           : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                        }`}
                      >
                        {addingId === id ? (
                          <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <span>Add</span>
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path></svg>
                          </>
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