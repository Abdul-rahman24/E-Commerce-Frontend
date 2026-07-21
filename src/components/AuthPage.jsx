// src/components/AuthPage.jsx
import React, { useState } from 'react';
import { signInUser, signUpUser, confirmOtp } from '../services/cognito';

const AuthPage = ({ onAuthSuccess }) => {
  const [view, setView] = useState('SIGN_IN'); // 'SIGN_IN', 'SIGN_UP', or 'CONFIRM_OTP'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signInUser(email, password);
      onAuthSuccess();
    } catch (err) {
      setError(err.message || 'Failed to sign in. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signUpUser(email, password);
      setView('CONFIRM_OTP');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await confirmOtp(email, otpCode);
      // Instead of auto-signing in, switch to SIGN_IN view cleanly!
      setView('SIGN_IN');
      setError('Email verified successfully! Please sign in below.');
    } catch (err) {
      setError(err.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gray-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          {view === 'SIGN_IN' && 'Sign in to your account'}
          {view === 'SIGN_UP' && 'Create a new account'}
          {view === 'CONFIRM_OTP' && 'Verify your email'}
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-200">
          
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm font-medium">
              {error}
            </div>
          )}

          {/* SIGN IN VIEW */}
          {view === 'SIGN_IN' && (
            <form className="space-y-6" onSubmit={handleSignIn}>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email address</label>
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <div className="text-center mt-4">
                <button
                  type="button" onClick={() => { setView('SIGN_UP'); setError(''); }}
                  className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
                >
                  Need an account? Sign up
                </button>
              </div>
            </form>
          )}

          {/* SIGN UP VIEW */}
          {view === 'SIGN_UP' && (
            <form className="space-y-6" onSubmit={handleSignUp}>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email address</label>
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, numbers & uppercase"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
              >
                {loading ? 'Creating account...' : 'Register'}
              </button>
              <div className="text-center mt-4">
                <button
                  type="button" onClick={() => { setView('SIGN_IN'); setError(''); }}
                  className="text-sm text-indigo-600 hover:text-indigo-500 font-medium"
                >
                  Already have an account? Sign in
                </button>
              </div>
            </form>
          )}

          {/* OTP CONFIRMATION VIEW */}
          {view === 'CONFIRM_OTP' && (
            <form className="space-y-6" onSubmit={handleConfirmOtp}>
              <p className="text-sm text-gray-600 text-center">
                We sent a 6-digit verification code to <span className="font-semibold text-gray-900">{email}</span>.
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 text-center">Verification Code</label>
                <input
                  type="text" required value={otpCode} onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="mt-2 block w-full text-center tracking-widest text-lg font-bold px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
              >
                {loading ? 'Verifying...' : 'Confirm & Sign In'}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};

export default AuthPage;