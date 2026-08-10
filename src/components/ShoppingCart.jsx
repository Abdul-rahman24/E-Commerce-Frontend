// src/components/ShoppingCart.jsx
import React, { useState, useEffect } from 'react';
import { fetchCart, removeFromCart, checkoutCart, fetchProducts } from '../services/api';
import PaymentModal from './PaymentModal';

const ShoppingCart = ({ onBackToShopping, onCartUpdated, onCheckoutSuccess }) => {
  const [cart, setCart] = useState({ items: [] });
  const [productImages, setProductImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingOrder, setPendingOrder] = useState(null);
  
  // 💡 NEW STATE: Address selection
  const [addressType, setAddressType] = useState('ACCOUNT');
  const [customAddress, setCustomAddress] = useState('');

  const loadCartAndImages = async () => {
    setLoading(true);
    try {
      const [cartRes, productsRes] = await Promise.all([fetchCart(), fetchProducts()]);
      
      const cartData = cartRes?.data || cartRes || { items: [] };
      setCart(cartData);

      const imgMap = {};
      const allProds = productsRes?.data || productsRes?.products || (Array.isArray(productsRes) ? productsRes : []);
      allProds.forEach(p => {
         const pId = p.id || p.product_id || p.productId;
         imgMap[pId] = p.image_url || p.image || (p.images && p.images[0]) || p.attributes?.image_url;
      });
      setProductImages(imgMap);

    } catch (err) {
      console.error("Failed to load cart data:", err);
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCartAndImages();
  }, []);

  const handleRemove = async (productId) => {
    await removeFromCart(productId);
    await loadCartAndImages();
    if (onCartUpdated) onCartUpdated();
  };

  const handleProceedToCheckout = async () => {
    if (addressType === 'NEW' && !customAddress.trim()) {
      setError("Please enter a valid shipping address.");
      return;
    }
    
    setError('');
    setCheckoutLoading(true);
    try {
      const orderResult = await checkoutCart();
      if (orderResult && orderResult.error) throw new Error(orderResult.error);
      const actualOrder = orderResult?.data || orderResult?.order || orderResult;
      setPendingOrder(actualOrder);
    } catch (err) {
      setError(err.message || "Failed to initiate checkout");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handlePaymentCompleted = async (paymentReceipt) => {
    setPendingOrder(null);
    if (onCartUpdated) onCartUpdated(); 
    const finalOrderId = paymentReceipt.order_id || pendingOrder?.order_id || pendingOrder?.orderId || "ORD-SUCCESS";
    if (onCheckoutSuccess) onCheckoutSuccess(finalOrderId);
  };

  const calculateTotal = () => {
    if (!cart.items || cart.items.length === 0) return 0;
    return cart.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }
  
  // Calculate est delivery
  const deliveryDateObj = new Date(Date.now() + (3 * 24 * 60 * 60 * 1000));
  const estimatedDelivery = deliveryDateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const finalAddress = addressType === 'ACCOUNT' ? 'Default Account Address (Chennai)' : customAddress;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Shopping Cart</h1>

      {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm font-medium">{error}</div>}
      
      {pendingOrder && (
        <PaymentModal 
          order={pendingOrder} 
          cartItems={cart.items}
          estDelivery={estimatedDelivery}
          address={finalAddress}
          onClose={() => setPendingOrder(null)} 
          onPaymentSuccess={handlePaymentCompleted} 
        />
      )}

      {!cart.items || cart.items.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007zM8.625 10.5a.375.375 0 11-.75 0 .375.375 0 01.75 0zm7.5 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">Your cart is completely empty</h3>
          <p className="mt-1 text-sm text-gray-500">Looks like you haven't added any items to your cart yet.</p>
          <div className="mt-6">
            <button onClick={onBackToShopping} className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Start Shopping
            </button>
          </div>
        </div>
      ) : (
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-12 lg:items-start">
          <div className="lg:col-span-8 bg-white shadow-sm rounded-lg border border-gray-200 divide-y divide-gray-200">
            {cart.items.map((item) => {
              const mappedImg = productImages[item.product_id];
              return (
                <div key={item.product_id} className="p-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="h-16 w-16 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center border border-gray-200">
                       {mappedImg ? <img src={mappedImg} alt={item.name} className="h-full w-full object-cover" /> : <span className="text-[10px] font-bold text-gray-400">NO IMG</span>}
                    </div>
                    <div>
                      <h4 className="text-base font-semibold text-gray-900">{item.name}</h4>
                      <p className="text-sm text-gray-500">Price: ${Number(item.price).toFixed(2)}</p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 mt-1">
                        Qty: {item.quantity}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6">
                    <span className="text-lg font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                    <button onClick={() => handleRemove(item.product_id)} className="text-red-600 hover:text-red-800 font-medium text-sm transition-colors">
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 lg:mt-0 lg:col-span-4 flex flex-col gap-6">
            {/* 💡 NEW UI: Address Selection Block */}
            <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-4 mb-4">Shipping Address</h2>
              <div className="space-y-3">
                <label className="flex items-start gap-3 cursor-pointer p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <input type="radio" name="address" checked={addressType === 'ACCOUNT'} onChange={() => setAddressType('ACCOUNT')} className="mt-1 text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
                  <div>
                    <span className="block text-sm font-bold text-gray-900">Default Account Address</span>
                    <span className="block text-xs text-gray-500 mt-1">Deliver to Chennai, India</span>
                  </div>
                </label>
                <label className="flex items-start gap-3 cursor-pointer p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                  <input type="radio" name="address" checked={addressType === 'NEW'} onChange={() => setAddressType('NEW')} className="mt-1 text-indigo-600 focus:ring-indigo-500 h-4 w-4" />
                  <div className="w-full">
                    <span className="block text-sm font-bold text-gray-900">Use a different address</span>
                    {addressType === 'NEW' && (
                      <textarea 
                        className="mt-2 w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500" 
                        rows="3" 
                        placeholder="Enter full shipping address..."
                        value={customAddress}
                        onChange={(e) => setCustomAddress(e.target.value)}
                      ></textarea>
                    )}
                  </div>
                </label>
              </div>
            </div>

            <div className="bg-white shadow-sm rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-4">Order Summary</h2>
              <div className="mt-4 space-y-4">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">${calculateTotal().toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-2 rounded">
                  <span>Est. Delivery</span>
                  <span className="font-bold text-indigo-600">{estimatedDelivery}</span>
                </div>
                <div className="border-t border-gray-200 pt-4 flex items-center justify-between">
                  <span className="text-base font-bold text-gray-900">Order Total</span>
                  <span className="text-xl font-extrabold text-indigo-600">${calculateTotal().toFixed(2)}</span>
                </div>
              </div>
              <div className="mt-6">
                <button onClick={handleProceedToCheckout} disabled={checkoutLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-all shadow-indigo-600/20 shadow-lg">
                  {checkoutLoading ? 'Initiating Checkout...' : 'Proceed to Checkout'}
                </button>
              </div>
              <div className="mt-4 text-center">
                <button type="button" onClick={onBackToShopping} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
                  or Continue Shopping →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShoppingCart;