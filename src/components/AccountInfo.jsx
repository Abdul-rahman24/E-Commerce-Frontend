// src/components/AccountInfo.jsx
import React from 'react';

const AccountInfo = ({ user, onBackToStore }) => {
  const emailKey = user?.email ? user.email.toLowerCase() : '';
  const savedProfile = JSON.parse(localStorage.getItem(`user_profile_${emailKey}`)) || {};

  const fullName = savedProfile.fullName || user?.username || "IDP Customer";
  const phone = savedProfile.phone || "+91 (Not Provided)";
  const address = savedProfile.address || "No shipping address on file. Please update during checkout.";
  const joinedDate = savedProfile.joinedDate || "Active Member";

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-900 px-6 py-8 text-white flex justify-between items-center">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest bg-indigo-500/30 px-2.5 py-1 rounded text-indigo-200">
              Customer Profile
            </span>
            <h1 className="text-2xl font-extrabold mt-2">{fullName}</h1>
            <p className="text-xs text-indigo-200 mt-0.5">Verified AWS Cognito Account • {joinedDate}</p>
          </div>
          <div className="h-14 w-14 rounded-full bg-white/10 flex items-center justify-center text-2xl font-bold border border-white/20">
            👤
          </div>
        </div>

        {/* Profile Details Grid */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Email Address</span>
              <span className="text-sm font-bold text-gray-900 mt-1 block">{user?.email || "N/A"}</span>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Phone Number</span>
              <span className="text-sm font-bold text-gray-900 mt-1 block">{phone}</span>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Default Shipping Address</span>
            <p className="text-sm font-medium text-gray-800 mt-1 whitespace-pre-line">{address}</p>
          </div>

          <div className="border-t border-gray-100 pt-6 flex justify-end">
            <button
              onClick={onBackToStore}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              ← Back to Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountInfo;