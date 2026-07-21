// src/components/MyOrders.jsx
import React, { useState, useEffect } from 'react';
import { fetchUserOrders } from '../services/api';

const MyOrders = ({ onBackToShopping }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);
      const data = await fetchUserOrders();
      setOrders(data);
      setLoading(false);
    };
    loadOrders();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-center justify-between border-b border-gray-200 pb-5 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Order History</h1>
          <p className="mt-2 text-sm text-gray-500">
            Check the status of recent orders and view your purchase details.
          </p>
        </div>
        <button
          onClick={onBackToShopping}
          className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
        >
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
            <button
              onClick={onBackToShopping}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Browse Catalog
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order, index) => {
            const orderId = order.order_id || order.orderId || `ORD-${index + 1000}`;
            const totalAmount = order.total_amount || order.totalAmount || order.total || 0;
            const status = order.status || 'Confirmed';
            const items = order.items || [];
            const date = order.created_at || order.timestamp || new Date().toLocaleDateString();

            return (
              <div key={orderId} className="bg-white shadow-sm rounded-lg border border-gray-200 overflow-hidden">
                {/* Order Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex space-x-8 text-sm">
                    <div>
                      <span className="block font-medium text-gray-500">Order Placed</span>
                      <span className="font-semibold text-gray-900">{date}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-500">Total</span>
                      <span className="font-semibold text-gray-900">${Number(totalAmount).toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="block font-medium text-gray-500">Order ID</span>
                      <span className="font-mono text-xs text-gray-700 bg-gray-200 px-2 py-1 rounded mt-0.5 inline-block">
                        {orderId}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      ● {status}
                    </span>
                  </div>
                </div>

                {/* Order Items List */}
                <div className="p-6 divide-y divide-gray-100">
                  {items.length > 0 ? (
                    items.map((item, idx) => (
                      <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="h-12 w-12 bg-indigo-50 rounded flex items-center justify-center text-indigo-600 font-bold">
                            {item.quantity || 1}x
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">{item.name || `Product #${item.product_id}`}</h4>
                            <p className="text-xs text-gray-500">ID: {item.product_id}</p>
                          </div>
                        </div>
                        <div className="text-sm font-semibold text-gray-900">
                          ${Number(item.price * (item.quantity || 1)).toFixed(2)}
                        </div>
                      </div>
                    ))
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