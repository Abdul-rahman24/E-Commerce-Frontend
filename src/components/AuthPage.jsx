// src/components/AuthPage.jsx
import React, { useState } from 'react';
import { signInUser, signUpUser, confirmOtp } from '../services/cognito';

const AuthPage = ({ onAuthSuccess }) => {
  // 💡 RESTORED 3-STEP STATE: 'SIGN_IN', 'SIGN_UP', or 'CONFIRM_OTP'
  const [view, setView] = useState('SIGN_IN'); 
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: '', // 💡 Now completely editable by the user!
    address: '',
    password: '',
    otpCode: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 1. SIGN IN HANDLER
  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await signInUser(formData.email, formData.password);
      onAuthSuccess();
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  // 2. SIGN UP HANDLER (Triggers Cognito OTP Email)
  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (!formData.fullName || !formData.phone || !formData.city || !formData.address) {
        throw new Error("Please fill in all profile fields.");
      }
      // Register with AWS Cognito
      await signUpUser(formData.email, formData.password);
      
      // Move to OTP confirmation view!
      setView('CONFIRM_OTP');
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  // 3. CONFIRM OTP HANDLER
  const handleConfirmOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Verify email code with AWS Cognito
      await confirmOtp(formData.email, formData.otpCode);
      
      // Persist customer profile to browser storage for Account Info view
      const profileData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: `${formData.address}, ${formData.city}`,
        joinedDate: new Date().toLocaleDateString()
      };
      localStorage.setItem(`user_profile_${formData.email.toLowerCase()}`, JSON.stringify(profileData));
      
      // Switch back to SIGN_IN cleanly
      setView('SIGN_IN');
      setError('🎉 Email verified successfully! Please sign in below.');
    } catch (err) {
      setError(err.message || "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
        <div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">
            {view === 'SIGN_IN' && 'Sign in to your account'}
            {view === 'SIGN_UP' && 'Create your customer account'}
            {view === 'CONFIRM_OTP' && 'Verify your email address'}
          </h2>
          <p className="mt-2 text-center text-xs text-gray-500">
            {view === 'CONFIRM_OTP' ? `We sent a 6-digit code to ${formData.email}` : "IDP Storefront Secure Authentication"}
          </p>
        </div>

        {error && (
          <div className={`p-3 rounded-lg text-xs font-semibold ${error.includes('🎉') ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
            {error}
          </div>
        )}

        {/* SIGN IN FORM */}
        {view === 'SIGN_IN' && (
          <form className="mt-8 space-y-4" onSubmit={handleSignIn}>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email Address</label>
              <input type="email" name="email" required value={formData.email} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
              <input type="password" name="password" required value={formData.password} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 px-4 rounded-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 mt-4 shadow-sm">
              {loading ? "Signing in..." : "Sign In"}
            </button>
            <div className="text-center mt-4">
              <button type="button" onClick={() => { setView('SIGN_UP'); setError(''); }} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
                New to IDP Storefront? Create an account.
              </button>
            </div>
          </form>
        )}

        {/* SIGN UP FORM */}
        {view === 'SIGN_UP' && (
          <form className="mt-8 space-y-4" onSubmit={handleSignUp}>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Full Name *</label>
              <input type="text" name="fullName" required placeholder="e.g., Syed Abdul Rahman" value={formData.fullName} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Phone Number *</label>
                <input type="tel" name="phone" required placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none" />
              </div>
              <div>
                {/* 💡 NOW FULLY EDITABLE LOCATION */}
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">City / Region *</label>
                <input type="text" name="city" required placeholder="e.g., Chennai, India" value={formData.city} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Shipping Address *</label>
              <textarea name="address" rows="2" required placeholder="Street address, Apartment, or Campus block..." value={formData.address} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"></textarea>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email Address *</label>
              <input type="email" name="email" required placeholder="you@example.com" value={formData.email} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password *</label>
              <input type="password" name="password" required placeholder="Min 8 chars, numbers & uppercase" value={formData.password} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none" />
            </div>

            <button type="submit" disabled={loading} className="w-full py-3 px-4 rounded-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 mt-4 shadow-sm">
              {loading ? "Registering..." : "Create Account 🚀"}
            </button>
            <div className="text-center mt-4">
              <button type="button" onClick={() => { setView('SIGN_IN'); setError(''); }} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
                Already have an account? Sign in here.
              </button>
            </div>
          </form>
        )}

        {/* CONFIRM OTP FORM */}
        {view === 'CONFIRM_OTP' && (
          <form className="mt-8 space-y-6" onSubmit={handleConfirmOtp}>
            <div>
              <label className="block text-xs font-bold text-gray-700 text-center uppercase mb-2">Enter Verification Code</label>
              <input
                type="text" name="otpCode" required value={formData.otpCode} onChange={handleChange} placeholder="123456"
                className="block w-full text-center tracking-widest text-2xl font-extrabold px-4 py-3 border-2 border-indigo-500 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-600"
              />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 px-4 rounded-lg text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 shadow-sm">
              {loading ? "Verifying..." : "Verify & Complete Registration ✅"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AuthPage;