// src/App.jsx
import React, { useState, useEffect } from 'react';
import ProductList from './components/ProductList';
import ShoppingCart from './components/ShoppingCart';
import OrderSuccess from './components/OrderSuccess';
import AuthPage from './components/AuthPage';
import MyOrders from './components/MyOrders';
import AdminDashboard from './components/AdminDashboard';
import { fetchCart } from './services/api';
import { getCurrentAuthUser, signOutUser } from './services/cognito';

// 💡 AUTHORIZED COGNITO ADMIN EMAIL (No hardcoded passwords!)
const ADMIN_EMAIL = 'ar3056108@gmail.com';

function App() {
  const [cartItemCount, setCartItemCount] = useState(0);
  const [currentView, setCurrentView] = useState('products'); // 'products', 'cart', 'success', 'auth', 'orders', 'admin'
  const [completedOrderId, setCompletedOrderId] = useState(null);
  const [user, setUser] = useState(null);

  const checkUserSession = async () => {
    const authUser = await getCurrentAuthUser();
    setUser(authUser);
  };

  const loadCartData = async () => {
    const response = await fetchCart();
    const cart = response?.data || response; 
    if (cart && cart.items) {
      const totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
      setCartItemCount(totalItems);
    } else {
      setCartItemCount(0);
    }
  };

  useEffect(() => {
    checkUserSession();
    loadCartData();
  }, []);

  const handleSignOut = () => {
    signOutUser();
    setUser(null);
    localStorage.removeItem('guest_user_id'); 
    setCartItemCount(0);
    setCurrentView('products');
    setTimeout(() => { loadCartData(); }, 300);
  };

  // 💡 SECURITY CHECK: True only if logged into Cognito with the exact admin email!
  const isUserAdmin = user && user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
      <div>
        {/* Do not render standard storefront navbar if inside Admin Portal */}
        {currentView !== 'admin' && (
          <nav className="bg-white shadow sticky top-0 z-50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex h-16 justify-between items-center">
                <div className="flex-shrink-0 cursor-pointer" onClick={() => setCurrentView('products')}>
                  <h1 className="text-2xl font-extrabold text-indigo-600">IDP Storefront</h1>
                </div>
                
                <div className="flex items-center space-x-6">
                  {/* 💡 COGNITO ADMIN BUTTON: Visible ONLY when logged in as ar3056108@gmail.com! */}
                  {isUserAdmin && (
                    <button
                      onClick={() => setCurrentView('admin')}
                      className="bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-700 text-xs font-extrabold px-3.5 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1.5 animate-fadeIn"
                    >
                      <span>⚡ Admin Portal</span>
                    </button>
                  )}

                  {user ? (
                    <div className="flex items-center space-x-4">
                      <span className="text-xs font-semibold text-green-700 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                        {user.email}
                      </span>
                      <button
                        onClick={() => setCurrentView('orders')}
                        className={`text-sm font-medium transition-colors ${
                          currentView === 'orders' ? 'text-indigo-600 font-bold' : 'text-gray-700 hover:text-indigo-600'
                        }`}
                      >
                        My Orders
                      </button>
                      <button
                        onClick={handleSignOut}
                        className="text-sm font-medium text-gray-500 hover:text-red-600 transition-colors border-l pl-4 border-gray-300"
                      >
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setCurrentView('auth')}
                      className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3.5 py-1.5 rounded-md shadow-sm transition-colors"
                    >
                      Sign In
                    </button>
                  )}

                  <button 
                    onClick={() => setCurrentView('cart')}
                    className="p-2 text-gray-400 hover:text-indigo-600 relative transition-colors"
                  >
                    <span className="sr-only">View cart</span>
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                    </svg>
                    {cartItemCount > 0 && (
                      <span className="absolute top-0 right-0 inline-flex items-center rounded-full bg-red-500 px-1.5 py-0.5 text-xs font-medium text-white ring-1 ring-inset ring-red-600/10 -mt-1 -mr-1">
                        {cartItemCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </nav>
        )}

        <main>
          {currentView === 'products' && <ProductList onAddToCartSuccess={loadCartData} />}
          {currentView === 'cart' && <ShoppingCart onBackToShopping={() => setCurrentView('products')} onCartUpdated={loadCartData} onCheckoutSuccess={(id) => { setCompletedOrderId(id); setCurrentView('success'); loadCartData(); }} />}
          {currentView === 'success' && <OrderSuccess orderId={completedOrderId} onContinueShopping={() => setCurrentView('products')} />}
          {currentView === 'auth' && <AuthPage onAuthSuccess={() => { checkUserSession(); setCurrentView('products'); loadCartData(); }} />}
          {currentView === 'orders' && <MyOrders onBackToShopping={() => setCurrentView('products')} />}
          {currentView === 'admin' && <AdminDashboard onBackToStore={() => setCurrentView('products')} />}
        </main>
      </div>

      {/* Clean Footer */}
      {currentView !== 'admin' && (
        <footer className="bg-white border-t border-gray-200 py-6 mt-20">
          <div className="max-w-7xl mx-auto px-4 text-center text-xs text-gray-400">
            <span>© 2026 IDP E-Commerce Systems. All rights reserved.</span>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;