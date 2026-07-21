// src/components/PaymentModal.jsx
import React, { useState } from 'react';
import { processPayment } from '../services/api';

const PaymentModal = ({ order, onClose, onPaymentSuccess }) => {
  const [method, setMethod] = useState('CREDIT_CARD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Extract order details securely
  const orderId = order.order_id || order.orderId || "ORD-PENDING";
  const totalAmount = order.total_amount || order.totalAmount || order.total || 0;

  const handlePayNow = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await processPayment(orderId, totalAmount, method);
      if (result.error) {
        throw new Error(result.error);
      }
      // Pass the transaction receipt back to the parent
      onPaymentSuccess(result);
    } catch (err) {
      setError(err.message || 'Payment authorization declined. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-gray-900 bg-opacity-75 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 animate-fadeIn">
        
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4 text-white flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold">IDP Secure Checkout</h3>
            <p className="text-xs text-indigo-200">Order Ref: {orderId}</p>
          </div>
          <div className="text-right">
            <span className="text-xs block text-indigo-200">Total Payable</span>
            <span className="text-xl font-extrabold">${Number(totalAmount).toFixed(2)}</span>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handlePayNow} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded text-xs font-medium">
              {error}
            </div>
          )}

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-3">
              Select Payment Method
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'CREDIT_CARD', label: '💳 Card' },
                { id: 'UPI_PAY', label: '📱 UPI / QR' },
                { id: 'NET_BANKING', label: '🏦 NetBank' }
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMethod(item.id)}
                  className={`py-2.5 px-3 border rounded-lg text-xs font-semibold flex flex-col items-center justify-center transition-all ${
                    method === item.id
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-600/20'
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Mock Card Form */}
          {method === 'CREDIT_CARD' && (
            <div className="space-y-3 bg-gray-50 p-3.5 rounded-lg border border-gray-200">
              <div>
                <label className="block text-[11px] font-medium text-gray-500">Card Number</label>
                <input
                  type="text"
                  disabled
                  value="4532 •••• •••• 8890 (Mock Test Card)"
                  className="mt-1 block w-full px-3 py-1.5 bg-gray-100 border border-gray-300 rounded text-xs text-gray-600 font-mono cursor-not-allowed"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-500">Expires</label>
                  <input
                    type="text"
                    disabled
                    value="12 / 28"
                    className="mt-1 block w-full px-3 py-1.5 bg-gray-100 border border-gray-300 rounded text-xs text-gray-600 font-mono cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-gray-500">CVV</label>
                  <input
                    type="password"
                    disabled
                    value="123"
                    className="mt-1 block w-full px-3 py-1.5 bg-gray-100 border border-gray-300 rounded text-xs text-gray-600 font-mono cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          )}

          {method === 'UPI_PAY' && (
            <div className="text-center py-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="w-24 h-24 bg-gray-200 mx-auto rounded flex items-center justify-center border-2 border-dashed border-gray-400 text-gray-500 text-xs font-mono">
                [MOCK QR]
              </div>
              <p className="mt-2 text-xs text-gray-500">Scan with any UPI app to authorize ${Number(totalAmount).toFixed(2)}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="w-1/3 py-2.5 px-4 border border-gray-300 rounded-md shadow-sm text-xs font-semibold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-2/3 flex justify-center items-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-xs font-bold text-white bg-green-600 hover:bg-green-700 focus:outline-none disabled:opacity-50 transition-all shadow-green-600/20 shadow-lg"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                `Pay $${Number(totalAmount).toFixed(2)} Now`
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default PaymentModal;