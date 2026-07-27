// src/components/ProductDetail.jsx
import React, { useState, useEffect } from 'react';
import { addToCart, fetchProducts } from '../services/api';

const ProductDetail = ({ product, onBack, onAddToCartSuccess, onSelectProduct }) => {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // 💡 FIX ISSUE 6: State to store live products from DynamoDB for recommendations
  const [suggestedProducts, setSuggestedProducts] = useState([]);

  // Exhaustive stock checker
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

  useEffect(() => {
    const loadSuggested = async () => {
      try {
        const res = await fetchProducts();
        const all = res?.data || res?.products || (Array.isArray(res) ? res : []);
        const currentId = product?.product_id || product?.productId || product?.id;
        // Filter out the currently viewed product from the live database items
        const filtered = all.filter(p => (p.product_id || p.productId || p.id) !== currentId);
        setSuggestedProducts(filtered.slice(0, 4)); // Show top 4 recommendations
      } catch (err) {
        console.error("Failed to load recommendations:", err);
      }
    };
    if (product) {
      loadSuggested();
      setQuantity(1); // Reset quantity selector when switching items
    }
  }, [product]);

  if (!product) return null;

  const id = product.product_id || product.productId || product.id;
  const price = Number(product.price || 0).toFixed(2);
  const stock = extractRealStock(product);
  const imageUrl = (product.images && product.images[0]) || product.image_url || product.image || product.attributes?.image_url;
  const description = product.description || "No detailed specification provided for this product in the AWS catalog.";

  const handleQuantityChange = (delta) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= (stock || 100)) {
      setQuantity(newQty);
    }
  };

  const handleAdd = async () => {
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await addToCart(id, quantity);
      if (res && res.error) throw new Error(res.error);
      setSuccessMsg(`Successfully added ${quantity} item(s) to your cart.`);
      if (onAddToCartSuccess) onAddToCartSuccess();
    } catch (err) {
      setError(err.message || "Could not add item to cart.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        
        {/* Breadcrumb */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-black text-gray-500 hover:text-indigo-600 mb-6 bg-white px-4 py-2.5 rounded-xl border border-gray-200/80 shadow-sm transition-all hover:shadow"
        >
          <span>←</span>
          <span>Back to Product Catalog</span>
        </button>

        {/* Main Product Container */}
        <div className="bg-white rounded-3xl shadow-lg border border-gray-200/80 overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-16">
          <div className="lg:col-span-6 bg-gray-100 p-8 flex items-center justify-center relative min-h-[400px]">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.name}
                className="max-h-[450px] w-auto object-contain drop-shadow-xl hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="text-gray-300 font-black text-2xl">NO IMAGE AVAILABLE</div>
            )}
            
            {product.category && (
              <span className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-3 py-1 rounded-lg text-xs font-black text-gray-800 uppercase tracking-wider border border-white/40 shadow-sm">
                {product.category}
              </span>
            )}
          </div>

          <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-mono text-gray-400">SKU: {product.sku || 'N/A'}</span>
                {stock > 0 ? (
                  <span className="bg-green-100 text-green-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                    In Stock ({stock} available)
                  </span>
                ) : (
                  <span className="bg-red-100 text-red-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                    Out of Stock
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-black text-gray-900 tracking-tight leading-tight mb-4">
                {product.name}
              </h1>

              <div className="text-3xl font-black text-indigo-600 mb-6">
                ${price}
              </div>

              <div className="border-t border-b border-gray-100 py-6 my-6">
                <h3 className="text-xs font-black uppercase tracking-wider text-gray-400 mb-2">Product Description</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {description}
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold">
                ⚠️ {error}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between animate-fadeIn">
                <span>✅ {successMsg}</span>
                <button onClick={onBack} className="underline font-black ml-2">View Cart →</button>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-xs font-black uppercase tracking-wider text-gray-700">Quantity</span>
                <div className="flex items-center border border-gray-300 rounded-xl bg-gray-50 overflow-hidden shadow-sm">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1 || stock <= 0}
                    className="px-4 py-2 text-gray-600 font-black hover:bg-gray-200 disabled:opacity-30 transition-colors"
                  >
                    -
                  </button>
                  <span className="px-6 py-2 text-sm font-black text-gray-900 bg-white border-x border-gray-200">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= stock || stock <= 0}
                    className="px-4 py-2 text-gray-600 font-black hover:bg-gray-200 disabled:opacity-30 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={loading || stock <= 0}
                className={`w-full py-4 px-6 rounded-2xl font-black text-sm text-white shadow-xl transition-all flex items-center justify-center gap-3 ${
                  stock > 0 
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/20 active:scale-[0.99]' 
                  : 'bg-gray-300 cursor-not-allowed shadow-none'
                }`}
              >
                {loading ? (
                  <>
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Adding to Cart...</span>
                  </>
                ) : stock > 0 ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                    <span>Add {quantity} to Cart (${(price * quantity).toFixed(2)})</span>
                  </>
                ) : (
                  <span>Item Currently Unavailable</span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 💡 FIX ISSUE 6: Suggested Products Grid from Live DynamoDB */}
        {suggestedProducts.length > 0 && (
          <div className="border-t border-gray-200 pt-12">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-black text-gray-900 tracking-tight">Recommended Tech Products</h3>
                <p className="text-xs text-gray-500 font-medium">Other high-performance items currently live in our AWS database</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {suggestedProducts.map((item) => {
                const recId = item.product_id || item.productId || item.id;
                const recPrice = Number(item.price || 0).toFixed(2);
                const recImg = (item.images && item.images[0]) || item.image_url || item.image;

                return (
                  <div
                    key={recId}
                    onClick={() => {
                      if (onSelectProduct) {
                        onSelectProduct(item);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    className="bg-white rounded-2xl p-4 border border-gray-200/80 hover:shadow-lg transition-all cursor-pointer flex flex-col group"
                  >
                    <div className="h-36 bg-gray-100 rounded-xl mb-3 flex items-center justify-center overflow-hidden">
                      {recImg ? (
                        <img src={recImg} alt={item.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <span className="text-xs font-black text-gray-300">NO IMG</span>
                      )}
                    </div>
                    <span className="text-[10px] font-black uppercase text-indigo-600">{item.category || 'Tech'}</span>
                    <h4 className="text-sm font-bold text-gray-900 truncate mt-0.5 group-hover:text-indigo-600 transition-colors">{item.name}</h4>
                    <span className="text-base font-black text-gray-900 mt-2 block">${recPrice}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ProductDetail;