// src/components/MyOrders.jsx
import React, { useState, useEffect } from 'react';
import { fetchUserOrders, fetchProducts } from '../services/api';

const MyOrders = ({ onBackToShopping }) => {
  const [orders, setOrders] = useState([]);
  const [productImages, setProductImages] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [ordersData, productsRes] = await Promise.all([
           fetchUserOrders(),
           fetchProducts()
        ]);
        
        setOrders(ordersData);

        const imgMap = {};
        const allProds = productsRes?.data || productsRes?.products || (Array.isArray(productsRes) ? productsRes : []);
        allProds.forEach(p => {
           const pId = p.id || p.product_id || p.productId;
           imgMap[pId] = p.image_url || p.image || (p.images && p.images[0]) || p.attributes?.image_url;
        });
        setProductImages(imgMap);

      } catch (err) {
         console.error("Failed to load order data:", err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <style>
        {`
          @keyframes drive {
            0% { transform: translateX(-10px); opacity: 0; }
            15% { opacity: 1; }
            85% { opacity: 1; }
            100% { transform: translateX(40px); opacity: 0; }
          }
          .animate-truck {
            animation: drive 3.5s infinite ease-in-out;
          }
        `}
      </style>

      <div className="flex items-center justify-between border-b border-gray-200 pb-5 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Your Deliveries</h1>
          <p className="mt-2 text-sm text-gray-500">Track the status of your recent orders in real-time.</p>
        </div>
        <button onClick={onBackToShopping} className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors">
          ← Continue Shopping
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg shadow-sm border border-gray-200">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No orders placed yet</h3>
          <p className="mt-1 text-sm text-gray-500">Start exploring our catalog to make your first purchase!</p>
          <div className="mt-6">
            <button onClick={onBackToShopping} className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Browse Catalog
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order, index) => {
            const orderId = order.order_id || order.orderId || `ORD-${index + 1000}`;
            const totalAmount = order.total_amount || order.totalAmount || order.total || 0;
            const items = order.items || [];
            
            const orderDateObj = order.created_at ? new Date(order.created_at) : new Date();
            const orderDateStr = orderDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
            const deliveryDateObj = new Date(orderDateObj.getTime() + (3 * 24 * 60 * 60 * 1000));
            const deliveryDateStr = deliveryDateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

            return (
              <div key={orderId} className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
                <div className="bg-slate-50 px-6 py-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex flex-wrap gap-8 text-sm">
                    <div>
                      <span className="block font-medium text-gray-500 text-xs uppercase tracking-wider mb-1">Order Placed</span>
                      <span className="font-bold text-gray-900">{orderDateStr}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-500 text-xs uppercase tracking-wider mb-1">Total</span>
                      <span className="font-bold text-gray-900">${Number(totalAmount).toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-500 text-xs uppercase tracking-wider mb-1">Est. Delivery</span>
                      <span className="font-bold text-indigo-600">{deliveryDateStr}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pr-4">
                    <div className="flex flex-col items-center">
                      <div className="bg-indigo-600 text-white h-8 w-8 rounded-full flex items-center justify-center shadow-md">✓</div>
                      <span className="text-[10px] font-bold text-indigo-600 mt-1 uppercase">Confirmed</span>
                    </div>
                    <div className="h-1 w-16 bg-indigo-100 rounded overflow-hidden relative">
                       <div className="absolute top-0 left-0 h-full w-full bg-indigo-500 animate-pulse"></div>
                    </div>
                    <div className="flex flex-col items-center relative">
                      <div className="bg-indigo-50 border-2 border-indigo-200 text-indigo-600 h-10 w-10 rounded-full flex items-center justify-center relative overflow-hidden">
                        <div className="animate-truck text-lg absolute">🚚</div>
                      </div>
                      <span className="text-[10px] font-bold text-indigo-400 mt-1 uppercase">In Transit</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 divide-y divide-gray-100">
                  {items.length > 0 ? (
                    items.map((item, idx) => {
                      // 💡 FIX: Exhaustive check for various ID formats from the microservices
                      const pId = item.product_id || item.productId || item.id || item.sku;
                      const imageUrl = productImages[pId];
                      
                      return (
                        <div key={idx} className="py-5 first:pt-0 last:pb-0 flex items-center justify-between hover:bg-gray-50/50 transition-colors rounded-lg px-2">
                          <div className="flex items-center space-x-5">
                            <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm flex items-center justify-center">
                               {imageUrl ? (
                                  <img src={imageUrl} alt={item.name} className="h-full w-full object-cover object-center" />
                               ) : (
                                  <span className="text-[10px] font-bold text-gray-400">NO IMG</span>
                               )}
                            </div>
                            <div>
                              <h4 className="text-base font-bold text-gray-900">{item.name || `Premium Item`}</h4>
                              <p className="text-sm text-gray-500 mt-0.5">
                                Qty: <span className="font-semibold text-gray-700">{item.quantity || 1}</span>
                              </p>
                            </div>
                          </div>
                          <div className="text-base font-bold text-gray-900">
                            ${Number(item.price * (item.quantity || 1)).toFixed(2)}
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-sm text-gray-500 italic">Order details saved in cloud archives.</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;