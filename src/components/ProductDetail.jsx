// src/components/ProductDetail.jsx
import React, { useState, useEffect } from 'react';
import { addToCart, fetchProducts } from '../services/api';

// 💡 ADDED: isAuthenticated, onRequireLogin, and onBuyNow props
const ProductDetail = ({ product, onBack, onAddToCartSuccess, onSelectProduct, isAuthenticated, onRequireLogin, onBuyNow }) => {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false); // Track Buy Now loading state
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [suggestedProducts, setSuggestedProducts] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 23, seconds: 59 });

  const extractRealStock = (p) => {
    if (!p) return 0;
    return Math.round(Number(
      p.availableQuantity ?? p.available_quantity ?? p.attributes?.availableQuantity ?? p.attributes?.stock ?? p.stock ?? p.quantity ?? 0
    ));
  };

  useEffect(() => {
    const loadSuggested = async () => {
      try {
        const res = await fetchProducts();
        const all = res?.data || res?.products || (Array.isArray(res) ? res : []);
        const currentId = product?.product_id || product?.productId || product?.id;
        const filtered = all.filter(p => (p.product_id || p.productId || p.id) !== currentId);
        setSuggestedProducts(filtered.slice(0, 4));
      } catch (err) {
        console.error("Failed to load recommendations:", err);
      }
    };
    if (product) {
      loadSuggested();
      setQuantity(1);
      setCurrentSlide(0);
    }
  }, [product]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!product) return null;

  const id = product.product_id || product.productId || product.id;
  const priceNum = Number(product.price || 0);
  const price = priceNum.toFixed(2);
  const fakeMrp = (priceNum * 1.2).toFixed(2); 
  
  const stock = extractRealStock(product);
  const mainImageUrl = (product.images && product.images[0]) || product.image_url || product.image || product.attributes?.image_url;
  
  const sliderImages = (product.images && product.images.length > 1) 
    ? product.images 
    : [
        mainImageUrl, 
        "https://images.unsplash.com/photo-1550029402-226115b7c579?w=800&q=80",
        "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=800&q=80"
      ];

  const description = product.description || "No detailed specification provided for this product in the AWS catalog.";

  const handleQuantityChange = (delta) => {
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= (stock || 100)) setQuantity(newQty);
  };

  // 💡 LOGIC UPDATE: Guarded Add to Cart
  const handleAdd = async () => {
    if (!isAuthenticated) {
      if (onRequireLogin) onRequireLogin();
      return;
    }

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

  // 💡 NEW LOGIC: Guarded Buy Now (Adds to cart, then redirects)
  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      if (onRequireLogin) onRequireLogin();
      return;
    }

    setIsBuyingNow(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await addToCart(id, quantity);
      if (res && res.error) throw new Error(res.error);
      if (onBuyNow) onBuyNow(); // Trigger parent to navigate to cart/checkout
    } catch (err) {
      setError(err.message || "Could not process Buy Now request.");
    } finally {
      // 💡 FIX: Ensure the loading spinner stops whether it succeeds or fails
      setIsBuyingNow(false);
    }
  };

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % sliderImages.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? sliderImages.length - 1 : prev - 1));

  return (
    <div className="bg-slate-50 min-h-screen py-8 px-4 sm:px-6 lg:px-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        
        <button onClick={onBack} className="inline-flex items-center gap-2 text-xs font-black text-slate-500 hover:text-indigo-600 mb-6 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow hover:-translate-x-1">
          <span>←</span><span>Back to Catalog</span>
        </button>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 mb-16">
          
          {/* Left Column: Interactive Image Gallery */}
          <div className="lg:col-span-6 bg-slate-100 flex flex-col relative group border-r border-slate-200">
            <div className="absolute top-6 left-6 z-10 bg-red-500 text-white text-xs font-black px-3 py-1.5 rounded shadow-lg flex items-center gap-2">
              <span className="animate-pulse">⚡</span> FLASH SALE ENDS IN {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
            </div>

            <div className="flex-1 relative overflow-hidden min-h-[500px] flex items-center justify-center p-8">
              {sliderImages[currentSlide] ? (
                <img
                  key={currentSlide}
                  src={sliderImages[currentSlide]}
                  alt={`${product.name} - View ${currentSlide + 1}`}
                  className="max-h-[450px] w-auto object-contain drop-shadow-2xl animate-fadeIn transition-transform duration-500 hover:scale-110 cursor-zoom-in"
                />
              ) : (
                <div className="text-slate-300 font-black text-2xl">NO IMAGE</div>
              )}

              <button onClick={prevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 h-10 w-10 flex items-center justify-center rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all font-bold hover:scale-110">
                 ←
              </button>
              <button onClick={nextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 h-10 w-10 flex items-center justify-center rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-all font-bold hover:scale-110">
                 →
              </button>
            </div>

            <div className="bg-white p-4 flex justify-center gap-3 border-t border-slate-200">
              {sliderImages.map((img, idx) => (
                <button 
                  key={idx} 
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-16 w-16 rounded-xl overflow-hidden border-2 transition-all ${currentSlide === idx ? 'border-indigo-600 shadow-md scale-105' : 'border-transparent opacity-50 hover:opacity-100 bg-slate-100'}`}
                >
                  <img src={img} alt="Thumbnail" className="h-full w-full object-cover mix-blend-multiply" />
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Product Details & Cart Actions */}
          <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2.5 py-1 rounded-md">
                  {product.category || 'Tech'}
                </span>
                <div className="flex text-amber-400 text-xs">
                  ★★★★<span className="text-slate-200">★</span> <span className="text-slate-400 ml-1 text-[10px]">(128 Reviews)</span>
                </div>
              </div>

              <h1 className="text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight mb-4">
                {product.name}
              </h1>
              
              <div className="flex items-end gap-3 mb-6">
                <span className="text-4xl font-black text-slate-900">${price}</span>
                <span className="text-lg font-bold text-slate-400 line-through mb-1">${fakeMrp}</span>
                <span className="text-sm font-black text-red-500 mb-1.5">(20% OFF)</span>
              </div>

              {stock > 0 && stock <= 15 ? (
                <div className="mb-6">
                  <div className="flex justify-between text-[11px] font-bold text-red-600 mb-1.5">
                    <span>🔥 High Demand</span>
                    <span>Only {stock} items left!</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full animate-pulse" style={{ width: `${(stock / 20) * 100}%` }}></div>
                  </div>
                </div>
              ) : stock > 15 ? (
                <div className="mb-6 flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 w-fit px-3 py-1.5 rounded-lg border border-emerald-100">
                  <span className="h-2 w-2 rounded-full bg-emerald-500"></span> In Stock & Ready to Ship
                </div>
              ) : (
                <div className="mb-6 flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-100 w-fit px-3 py-1.5 rounded-lg border border-slate-200">
                  Out of Stock
                </div>
              )}

              <div className="p-5 bg-gradient-to-br from-amber-50 to-orange-50/30 border border-amber-200/60 rounded-2xl mb-6">
                <h4 className="text-[10px] font-extrabold text-amber-800 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <span className="text-amber-500">🏷️</span> Available Offers
                </h4>
                <ul className="space-y-3 text-xs text-amber-900/80 font-medium">
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 opacity-80">💳</span>
                    <span><strong className="text-amber-900 font-bold">Bank Offer:</strong> Get 10% Instant Discount on select Credit Card EMIs.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 opacity-80">🚚</span>
                    <span><strong className="text-amber-900 font-bold">Express Shipping:</strong> Free same-day priority delivery available for Chennai locations.</span>
                  </li>
                </ul>
              </div>

              <div className="flex items-center justify-between py-4 border-t border-b border-slate-100 mb-6">
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-xl">🛡️</span>
                  <span className="text-[9px] font-bold text-slate-500 uppercase">1 Yr Warranty</span>
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-xl">🔄</span>
                  <span className="text-[9px] font-bold text-slate-500 uppercase">7 Day Return</span>
                </div>
                <div className="flex flex-col items-center gap-1 text-center">
                  <span className="text-xl">🔒</span>
                  <span className="text-[9px] font-bold text-slate-500 uppercase">Secure Pay</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">About this item</h3>
                <p className="text-sm text-slate-600 leading-relaxed font-medium">{description}</p>
              </div>
            </div>

            {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2"><span>⚠️</span> {error}</div>}
            {successMsg && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between animate-fadeIn">
                <div className="flex items-center gap-2"><span>✅</span> {successMsg}</div>
                <button onClick={onBack} className="underline font-black text-emerald-800 hover:text-emerald-900">View Cart →</button>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Quantity</span>
                <div className="flex items-center border border-slate-300 rounded-xl bg-white overflow-hidden shadow-sm h-12">
                  <button type="button" onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1 || stock <= 0} className="px-5 h-full text-slate-600 font-black hover:bg-slate-100 disabled:opacity-30 transition-colors">-</button>
                  <span className="px-6 text-sm font-black text-slate-900 bg-white border-x border-slate-200 h-full flex items-center justify-center min-w-[3rem]">{quantity}</span>
                  <button type="button" onClick={() => handleQuantityChange(1)} disabled={quantity >= stock || stock <= 0} className="px-5 h-full text-slate-600 font-black hover:bg-slate-100 disabled:opacity-30 transition-colors">+</button>
                </div>
              </div>

              {/* 💡 UI UPDATE: Side-by-side Add to Cart and Buy Now buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={loading || isBuyingNow || stock <= 0}
                  className={`flex-1 py-4 px-6 rounded-2xl font-black text-sm transition-all duration-300 flex items-center justify-center gap-3 ${
                    stock > 0 
                    ? 'bg-slate-100 text-slate-900 hover:bg-slate-200 border border-slate-300 active:scale-[0.98]' 
                    : 'bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed'
                  }`}
                >
                  {loading ? (
                    <><div className="h-5 w-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div><span>Adding...</span></>
                  ) : stock > 0 ? (
                    <><span>Add to Cart</span></>
                  ) : (
                    <span>Sold Out</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBuyNow}
                  disabled={loading || isBuyingNow || stock <= 0}
                  className={`flex-1 py-4 px-6 rounded-2xl font-black text-sm text-white shadow-xl transition-all duration-300 flex items-center justify-center gap-3 ${
                    stock > 0 
                    ? 'bg-amber-500 hover:bg-amber-600 hover:shadow-amber-500/25 active:scale-[0.98]' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                  }`}
                >
                  {isBuyingNow ? (
                    <><div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Processing...</span></>
                  ) : stock > 0 ? (
                    <><span>Buy Now — ${(price * quantity).toFixed(2)}</span></>
                  ) : (
                    <span>Unavailable</span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Products Grid */}
        {suggestedProducts.length > 0 && (
          <div className="border-t border-slate-200 pt-12 pb-8">
            <div className="mb-8">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">You Might Also Like</h3>
              <p className="text-sm font-medium text-slate-500 mt-1">Customers who viewed this item also explored these products.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {suggestedProducts.map((item) => {
                const recId = item.product_id || item.productId || item.id;
                const recPrice = Number(item.price || 0).toFixed(2);
                const recImg = (item.images && item.images[0]) || item.image_url || item.image;

                return (
                  <div key={recId} onClick={() => { if (onSelectProduct) { onSelectProduct(item); window.scrollTo({ top: 0, behavior: 'smooth' }); } }} className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-indigo-400 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col group">
                    <div className="h-40 bg-slate-50 rounded-xl mb-4 flex items-center justify-center overflow-hidden mix-blend-multiply">
                      {recImg ? <img src={recImg} alt={item.name} className="h-full w-full object-contain group-hover:scale-110 transition-transform duration-500" /> : <span className="text-[10px] font-black text-slate-300">NO IMG</span>}
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500 mb-1">{item.category || 'Tech'}</span>
                    <h4 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-indigo-600 transition-colors">{item.name}</h4>
                    <div className="mt-2 flex items-center justify-between">
                       <span className="text-base font-black text-slate-900">${recPrice}</span>
                       <span className="text-slate-300 group-hover:text-indigo-600 transition-colors">→</span>
                    </div>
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