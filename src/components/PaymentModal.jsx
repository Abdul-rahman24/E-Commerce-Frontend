// src/components/PaymentModal.jsx
import React, { useState } from 'react';
import { processPayment } from '../services/api';

const PaymentModal = ({ order, cartItems, estDelivery, address, onClose, onPaymentSuccess }) => {
  const [method, setMethod] = useState('CREDIT_CARD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const orderId = order.order_id || order.orderId || "ORD-PENDING";
  const totalAmount = order.total_amount || order.totalAmount || order.total || 0;

  const handlePayNow = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const result = await processPayment(orderId, totalAmount, method);
      if (result && result.error) throw new Error(result.error);
      onPaymentSuccess(result || { success: true, transaction_id: `TXN-${Date.now()}` });
    } catch (err) {
      setError(err.message || 'Payment authorization declined by gateway. Please verify card details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 overflow-y-auto flex flex-col justify-between font-sans">
      
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm sticky top-0 z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="bg-green-600 text-white p-2 rounded-xl font-black text-lg leading-none shadow-md shadow-green-500/20">🔒</span>
          <div>
            <h2 className="text-base font-black text-gray-900 tracking-tight">IDP Secure Gateway</h2>
            <p className="text-[11px] font-semibold text-gray-400">256-Bit TLS Encryption Active</p>
          </div>
        </div>
        <button 
          type="button" 
          onClick={onClose} 
          disabled={loading}
          className="text-gray-400 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors text-sm font-bold flex items-center gap-1"
        >
          <span>✕ Cancel Checkout</span>
        </button>
      </header>

      <main className="max-w-4xl mx-auto w-full px-4 py-8 flex-grow flex items-center justify-center">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 w-full bg-white rounded-3xl shadow-xl border border-gray-200/80 overflow-hidden">
          
          {/* Left Column: Extensive Order Summary */}
          <div className="md:col-span-5 bg-slate-900 text-white p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
            
            <div className="relative z-10">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-indigo-400 bg-indigo-950/80 px-3 py-1 rounded-full border border-indigo-800">
                Order Review
              </span>
              <h3 className="text-3xl font-black mt-4 tracking-tight">${Number(totalAmount).toFixed(2)}</h3>
              <p className="text-xs text-slate-400 mt-1 font-mono">Ref: {orderId}</p>

              {/* 💡 NEW: List of products in Payment view */}
              {cartItems && cartItems.length > 0 && (
                 <div className="mt-6 max-h-32 overflow-y-auto scrollbar-thin pr-2 space-y-3 border-t border-b border-slate-800 py-4">
                   {cartItems.map(item => (
                     <div key={item.product_id} className="flex justify-between text-xs">
                       <span className="text-slate-200 truncate pr-2">{item.quantity}x {item.name}</span>
                       <span className="font-bold text-white">${(item.price * item.quantity).toFixed(2)}</span>
                     </div>
                   ))}
                 </div>
              )}

              {/* 💡 NEW: Delivery and Address Details */}
              <div className="mt-6 space-y-4 text-xs">
                <div>
                  <h4 className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 font-bold">Delivery Address</h4>
                  <p className="text-slate-300 font-medium leading-relaxed bg-slate-800/50 p-2 rounded-lg border border-slate-700/50">{address}</p>
                </div>
                <div>
                  <h4 className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 font-bold">Estimated Arrival</h4>
                  <p className="text-indigo-300 font-bold bg-indigo-950/30 p-2 rounded-lg border border-indigo-500/20">🚚 {estDelivery}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800/80">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                <span>Gateway Status: Operational</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 p-8">
            <h3 className="text-lg font-black text-gray-900 mb-6 tracking-tight">Select Payment Method</h3>

            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                <span>⚠️ {error}</span>
              </div>
            )}

            <form onSubmit={handlePayNow} className="space-y-6">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'CREDIT_CARD', label: '💳 Credit / Debit', sub: 'Instant processing' },
                  { id: 'UPI_PAY', label: '📱 UPI / QR', sub: 'GPay, PhonePe, Paytm' },
                  { id: 'NET_BANKING', label: '🏦 NetBanking', sub: 'All Indian Banks' }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    className={`p-3.5 border rounded-2xl text-left transition-all flex flex-col justify-between ${
                      method === item.id
                        ? 'border-indigo-600 bg-indigo-50/50 text-indigo-950 ring-2 ring-indigo-600/20 shadow-sm'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <span className="text-xs font-extrabold block">{item.label}</span>
                    <span className="text-[10px] font-medium text-gray-400 mt-1 block truncate">{item.sub}</span>
                  </button>
                ))}
              </div>

              {method === 'CREDIT_CARD' && (
                <div className="space-y-4 bg-gray-50 p-5 rounded-2xl border border-gray-200/80 animate-fadeIn">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Card Number</label>
                    <div className="relative">
                      <input type="text" disabled value="4532 •••• •••• 8890" className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-sm text-gray-800 font-mono font-bold shadow-sm cursor-not-allowed" />
                      <span className="absolute right-3 top-3.5 text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded">TEST CARD</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Expiration Date</label>
                      <input type="text" disabled value="12 / 28" className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-sm text-gray-800 font-mono font-bold shadow-sm cursor-not-allowed" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">Security Code (CVV)</label>
                      <input type="password" disabled value="123" className="w-full px-4 py-3 bg-white border border-gray-300 rounded-xl text-sm text-gray-800 font-mono font-bold shadow-sm cursor-not-allowed" />
                    </div>
                  </div>
                </div>
              )}

              {method === 'UPI_PAY' && (
                <div className="text-center py-6 bg-gray-50 rounded-2xl border border-gray-200/80 animate-fadeIn">
                  <div className="w-36 h-36 bg-white mx-auto rounded-2xl flex items-center justify-center border-2 border-dashed border-gray-300 text-gray-400 text-xs font-mono shadow-inner">
                    [DYNAMIC UPI QR]
                  </div>
                  <p className="mt-3 text-xs font-bold text-gray-700">Scan with any UPI application to authorize</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">Mock transaction will auto-approve</p>
                </div>
              )}

              {method === 'NET_BANKING' && (
                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200/80 text-center animate-fadeIn">
                  <span className="text-2xl block mb-2">🏦</span>
                  <p className="text-xs font-bold text-gray-800">Direct Bank Account Transfer</p>
                  <p className="text-[11px] text-gray-500 mt-1">Select your bank from the simulated portal upon authorization.</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 px-6 rounded-2xl shadow-lg shadow-indigo-600/20 text-sm font-black text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 transition-all active:scale-[0.99] flex justify-center items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Processing Transaction...</span>
                  </>
                ) : (
                  <span>Authorize Payment (${Number(totalAmount).toFixed(2)}) →</span>
                )}
              </button>
            </form>
          </div>

        </div>
      </main>
      
      <footer className="py-6 text-center text-xs font-semibold text-gray-400 border-t border-gray-200 bg-white">
        <span>© 2026 IDP Payments Inc. PCI-DSS Level 1 Certified Infrastructure.</span>
      </footer>
    </div>
  );
};

export default PaymentModal;