// src/components/OrderSuccess.jsx
import React from 'react';

const OrderSuccess = ({ orderId, onContinueShopping }) => {
  return (
    <div className="bg-white min-h-[70vh] flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center border p-10 rounded-2xl shadow-sm bg-gray-50">
        
        {/* Animated Green Checkmark */}
        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-green-100">
          <svg className="h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
          Order Confirmed!
        </h2>
        
        <p className="mt-2 text-sm text-gray-600">
          Thank you for your purchase. Your background AWS microservices are already processing it!
        </p>
        
        <div className="mt-8 border-t border-b border-gray-200 py-4">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Order Reference</p>
          <p className="mt-1 text-lg font-bold text-indigo-600">{orderId}</p>
        </div>

        <div className="mt-8">
          <button
            onClick={onContinueShopping}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;