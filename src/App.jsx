// src/App.jsx
import React, { useState, useEffect } from 'react';
import ProductList from './components/ProductList';
import ProductDetail from './components/ProductDetail';
import ShoppingCart from './components/ShoppingCart';
import OrderSuccess from './components/OrderSuccess';
import AuthPage from './components/AuthPage';
import MyOrders from './components/MyOrders';
import AccountInfo from './components/AccountInfo';
import AdminDashboard from './components/AdminDashboard';
import { fetchCart } from './services/api';
import { getCurrentAuthUser, signOutUser } from './services/cognito';

const ADMIN_EMAIL = 'ar3056108@gmail.com';

function App() {
  const [cartItemCount, setCartItemCount] = useState(0);
  const [currentView, setCurrentView] = useState(() => {
    return localStorage.getItem('app_active_view') || 'products';
  });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [completedOrderId, setCompletedOrderId] = useState(null);
  const [user, setUser] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navigateTo = (viewName) => {
    localStorage.setItem('app_active_view', viewName);
    setCurrentView(viewName);
    window.scrollTo(0, 0);
  };

  const checkUserSession = async () => {
    const authUser = await getCurrentAuthUser();
    setUser(authUser);
  };

  const loadCartData = async () => {
    const response = await fetchCart();
    const cart = response?.data || response; 
    if (cart && cart.items) {
      setCartItemCount(cart.items.reduce((total, item) => total + item.quantity, 0));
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
    setIsMenuOpen(false);
    localStorage.removeItem('guest_user_id'); 
    setCartItemCount(0);
    navigateTo('products');
    setTimeout(() => { loadCartData(); }, 300);
  };

  const isUserAdmin = user && user.email && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const handleOpenProductDetail = (product) => {
    setSelectedProduct(product);
    navigateTo('product-detail');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-between font-sans text-gray-900" onClick={() => isMenuOpen && setIsMenuOpen(false)}>
      <div>
        {currentView !== 'admin' && (
          <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex h-16 justify-between items-center">
                <div className="flex-shrink-0 cursor-pointer flex items-center gap-2" onClick={() => navigateTo('products')}>
                  <span className="bg-indigo-600 text-white p-2 rounded-xl font-black text-xl leading-none shadow-md shadow-indigo-500/20">IDP</span>
                  <h1 className="text-xl font-black tracking-tight text-gray-900">Storefront</h1>
                </div>
                
                <div className="flex items-center space-x-5">
                  {isUserAdmin && (
                    <button
                      onClick={() => navigateTo('admin')}
                      className="bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-700 text-xs font-extrabold px-3.5 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1.5"
                    >
                      <span>⚡ Store Admin</span>
                    </button>
                  )}

                  {user ? (
                    <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-3.5 py-1.5 rounded-full text-xs font-bold border border-gray-300 transition-all shadow-sm"
                      >
                        <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span>{user.email.split('@')[0]}</span>
                        <svg className="h-3 w-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 divide-y divide-gray-100">
                          <div className="px-4 py-3 bg-gray-50/50 rounded-t-xl">
                            <p className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">Signed in as</p>
                            <p className="text-xs font-bold text-gray-900 truncate mt-0.5">{user.email}</p>
                          </div>
                          <div className="py-1">
                            <button
                              onClick={() => { navigateTo('orders'); setIsMenuOpen(false); }}
                              className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2"
                            >
                              <span>📦 My Orders</span>
                            </button>
                            <button
                              onClick={() => { navigateTo('account'); setIsMenuOpen(false); }}
                              className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 flex items-center gap-2"
                            >
                              <span>👤 Account Profile</span>
                            </button>
                          </div>
                          <div className="py-1">
                            <button
                              onClick={handleSignOut}
                              className="w-full text-left px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 rounded-b-xl"
                            >
                              <span>🚪 Sign Out</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => navigateTo('auth')}
                      className="text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl shadow-md shadow-indigo-500/10 transition-all"
                    >
                      Sign In
                    </button>
                  )}

                  <button onClick={() => navigateTo('cart')} className="p-2 text-gray-600 hover:text-indigo-600 relative transition-colors">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.75" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                    </svg>
                    {cartItemCount > 0 && (
                      <span className="absolute top-0 right-0 inline-flex items-center justify-center rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-black text-white ring-2 ring-white -mt-1 -mr-1 min-w-[18px]">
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
          {currentView === 'products' && (
            <ProductList 
              isAuthenticated={!!user}
              onRequireLogin={() => navigateTo('auth')}
              onAddToCartSuccess={loadCartData} 
              onProductClick={handleOpenProductDetail}
            />
          )}
          {currentView === 'product-detail' && selectedProduct && (
            <ProductDetail 
              product={selectedProduct} 
              isAuthenticated={!!user}
              onRequireLogin={() => navigateTo('auth')}
              onBuyNow={() => { 
                loadCartData(); 
                navigateTo('cart'); 
              }}
              onBack={() => navigateTo('products')} 
              onAddToCartSuccess={loadCartData}
              onSelectProduct={handleOpenProductDetail}
            />
          )}
          {currentView === 'cart' && <ShoppingCart onBackToShopping={() => navigateTo('products')} onCartUpdated={loadCartData} onCheckoutSuccess={(id) => { setCompletedOrderId(id); navigateTo('success'); loadCartData(); }} />}
          {currentView === 'success' && <OrderSuccess orderId={completedOrderId} onContinueShopping={() => navigateTo('products')} />}
          {currentView === 'auth' && <AuthPage onAuthSuccess={() => { checkUserSession(); navigateTo('products'); loadCartData(); }} />}
          {currentView === 'orders' && <MyOrders onBackToShopping={() => navigateTo('products')} />}
          {currentView === 'account' && <AccountInfo user={user} onBackToStore={() => navigateTo('products')} />}
          {currentView === 'admin' && <AdminDashboard onBackToStore={() => navigateTo('products')} />}
        </main>
      </div>

      {/* Professional E-Commerce Retail Footer */}
      {currentView !== 'admin' && (
        <footer className="bg-slate-900 text-white border-t border-slate-800 pt-16 pb-12 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-indigo-600 text-white p-2 rounded-xl font-black text-xl leading-none">IDP</span>
                <span className="text-lg font-black tracking-tight text-white">Retail Storefront</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Modern online destination delivering premium lifestyle products, verified customer reviews, and fast, dependable order fulfillment.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-4">Shopping Benefits</h4>
              <ul className="space-y-2 text-xs text-slate-300 font-medium">
                <li>• Free Express Shipping Available</li>
                <li>• Real-Time Stock Availability</li>
                <li>• 100% Secure Checkout</li>
                <li>• Fast Order Processing</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-4">Customer Care</h4>
              <ul className="space-y-2 text-xs text-slate-300 font-medium">
                <li><button onClick={() => navigateTo('orders')} className="hover:text-white transition-colors">Track Your Orders</button></li>
                <li><button onClick={() => navigateTo('account')} className="hover:text-white transition-colors">Account & Security</button></li>
                <li><button onClick={() => navigateTo('cart')} className="hover:text-white transition-colors">View Shopping Cart</button></li>
                <li><button onClick={() => navigateTo('products')} className="hover:text-white transition-colors">Browse Full Catalog</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-4">Corporate Office</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                IDP Retail Systems Inc.<br />
                Online Storefront Division<br />
                Chennai, Tamil Nadu, India<br />
                <span className="text-indigo-400 mt-2 block font-mono">support@idp-store.com</span>
              </p>
            </div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-semibold">
            <span>© 2026 IDP Retail Systems Inc. All rights reserved.</span>
            <span className="mt-2 sm:mt-0 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              All Store Systems Operational
            </span>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;