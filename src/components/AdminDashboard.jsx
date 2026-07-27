// src/components/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { fetchProducts, createProduct, updateProduct, deleteProduct, syncInventoryStock } from '../services/api';

const AdminDashboard = ({ onBackToStore }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState({ type: '', text: '' });
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: '',
    price: '',
    stock: '',
    brand: 'IDP Originals',
    category: 'Electronics',
    sku: '',
    image_url: '',
    description: ''
  };
  const [formState, setFormState] = useState(initialForm);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice({ type: '', text: '' }), 5000);
  };

  const loadCatalogData = async () => {
    setLoading(true);
    try {
      const res = await fetchProducts();
      const arr = res?.data || res?.products || (Array.isArray(res) ? res : []);
      setProducts(arr);
    } catch (err) {
      showNotice('error', 'Failed to synchronize with store database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogData();
  }, []);

  const extractRealStock = (p) => {
    if (!p) return 0;
    return Math.round(Number(
      p.availableQuantity ?? 
      p.available_quantity ?? 
      p.attributes?.availableQuantity ?? 
      p.attributes?.stock ?? 
      p.stock ?? 
      p.quantity ?? 
      0
    ));
  };

  const handleEditClick = (product) => {
    const id = product.product_id || product.productId || product.id;
    setEditingId(id);
    setFormState({
      name: product.name || '',
      price: product.price || '',
      stock: extractRealStock(product),
      brand: product.brand || product.attributes?.brand || 'IDP Originals',
      category: product.category || 'Electronics',
      sku: product.sku || '',
      image_url: (product.images && product.images[0]) || product.image_url || '',
      description: product.description || product.attributes?.specs || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormState(initialForm);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const targetSku = formState.sku || `SKU-${Date.now().toString().slice(-6)}`;
      const numStock = Math.round(Number(formState.stock || 0));

      if (editingId) {
        const originalProduct = products.find(p => (p.product_id || p.productId || p.id) === editingId);
        const originalStock = extractRealStock(originalProduct);
        const stockDelta = numStock - originalStock; 

        const res = await updateProduct(editingId, {
          ...formState,
          sku: targetSku,
          category: formState.category,
          attributes: { stock: numStock, brand: formState.brand }
        });
        if (res && res.error) throw new Error(res.error);
        
        if (stockDelta !== 0) {
          const invRes = await syncInventoryStock(editingId, stockDelta);
          if (invRes && invRes.error) throw new Error(`Inventory API failed: ${invRes.error}`);
        }
        
        showNotice('success', `💾 Updated "${formState.name}". Inventory adjusted by ${stockDelta > 0 ? `+${stockDelta}` : stockDelta}.`);
        setEditingId(null);
      } else {
        const res = await createProduct({
          ...formState,
          sku: targetSku,
          stock: numStock
        });
        if (res && res.error) throw new Error(res.error);
        showNotice('success', `🚀 Published "${formState.name}" to store catalog.`);
      }

      setFormState(initialForm);
      await loadCatalogData();
    } catch (err) {
      showNotice('error', err.message || 'Operation failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (productId, name) => {
    if (!window.confirm(`Permanently delete "${name}" from store catalog?`)) return;
    setActionLoading(true);
    try {
      const res = await deleteProduct(productId);
      if (res && res.error) throw new Error(res.error);
      showNotice('success', `🗑️ Permanently removed "${name}".`);
      await loadCatalogData();
    } catch (err) {
      showNotice('error', err.message || 'Delete failed.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 min-h-screen text-gray-100 pb-20 font-sans">
      {/* Admin Header */}
      <div className="bg-slate-800 border-b border-slate-700 px-6 py-4 sticky top-0 z-40 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <span className="bg-amber-500 text-slate-950 px-2.5 py-1 rounded font-black text-xs uppercase tracking-widest">
            Store Catalog Manager
          </span>
          <h1 className="text-xl font-black text-white">Product & Inventory Portal</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadCatalogData}
            disabled={loading}
            className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border border-slate-600"
          >
            <span>🔄 Refresh Stock</span>
          </button>
          <button
            onClick={onBackToStore}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
          >
            ← Exit to Store
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {notice.text && (
          <div className={`mb-6 p-4 rounded-2xl text-xs font-bold flex items-center justify-between border shadow-lg animate-fadeIn ${
            notice.type === 'error' ? 'bg-red-950/80 border-red-500/50 text-red-200' : 'bg-emerald-950/80 border-emerald-500/50 text-emerald-200'
          }`}>
            <span>{notice.text}</span>
            <button onClick={() => setNotice({ type: '', text: '' })} className="text-lg">×</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-5 bg-slate-800 p-6 rounded-3xl border border-slate-700/80 shadow-xl h-fit sticky top-24">
            <h2 className="text-base font-black text-white mb-6 flex items-center justify-between">
              <span>{editingId ? '✏️ Edit Item & Adjust Stock' : '➕ Publish New Product'}</span>
              {editingId && (
                <button onClick={handleCancelEdit} className="text-xs text-amber-400 hover:underline font-bold">
                  Cancel Edit
                </button>
              )}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="e.g., Premium Wireless Headphones"
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formState.price}
                    onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                    placeholder="99.99"
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Available Inventory 📦</label>
                  <input
                    type="number"
                    required
                    value={formState.stock}
                    onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                    placeholder="50"
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-bold text-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Brand *</label>
                  <input
                    type="text"
                    required
                    value={formState.brand}
                    onChange={(e) => setFormState({ ...formState, brand: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    placeholder="Electronics"
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Image Upload / URL</label>
                <input
                  type="text"
                  value={formState.image_url}
                  onChange={(e) => setFormState({ ...formState, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Description *</label>
                <textarea
                  rows="3"
                  required
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Detailed product features and specifications..."
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-3.5 px-6 rounded-xl font-black text-xs text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all flex justify-center items-center gap-2 mt-2"
              >
                {actionLoading ? (
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span>{editingId ? '💾 Save & Update Stock' : '🚀 Publish Item to Catalog'}</span>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Live Inventory Ledger */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-slate-800 p-5 rounded-3xl border border-slate-700/80 flex justify-between items-center">
              <div>
                <h3 className="text-base font-black text-white">Live Inventory Management</h3>
                <p className="text-xs text-slate-400">Real-time stock synchronization across all sales channels</p>
              </div>
              <span className="bg-indigo-950 text-indigo-400 px-3 py-1.5 rounded-xl font-extrabold text-xs border border-indigo-800/60">
                {products.length} Total SKUs
              </span>
            </div>

            {loading ? (
              <div className="text-center py-20 text-slate-500 font-bold text-sm">Loading store catalog...</div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-slate-800/50 rounded-3xl border border-slate-800 text-slate-500 font-bold text-sm">
                No items found in store catalog.
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((p) => {
                  const id = p.product_id || p.productId || p.id;
                  const price = Number(p.price || 0).toFixed(2);
                  const realStock = extractRealStock(p);
                  const imageUrl = (p.images && p.images[0]) || p.image_url || p.image || p.attributes?.image_url;

                  return (
                    <div key={id} className="bg-slate-800 p-4 rounded-2xl border border-slate-700/80 flex items-center justify-between gap-4 hover:border-slate-600 transition-all">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="h-14 w-14 rounded-xl bg-slate-900 flex-shrink-0 overflow-hidden flex items-center justify-center border border-slate-700">
                          {imageUrl ? (
                            <img src={imageUrl} alt={p.name} className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-[10px] font-black text-slate-600">NO IMG</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-black uppercase text-indigo-400 tracking-wider block truncate">{p.category}</span>
                          <h4 className="text-sm font-bold text-white truncate">{p.name}</h4>
                          <span className="text-[11px] font-mono text-slate-400 block">SKU: {p.sku || id.slice(0,8)}</span>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="text-base font-black text-white block">${price}</span>
                        <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md inline-block mt-1 ${
                          realStock > 10 ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/50' : 
                          realStock > 0 ? 'bg-amber-950 text-amber-400 border border-amber-800/50' : 
                          'bg-red-950 text-red-400 border border-red-800/50'
                        }`}>
                          {realStock > 0 ? `${realStock} in stock` : 'OUT OF STOCK'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <button
                          onClick={() => handleEditClick(p)}
                          className="bg-slate-700 hover:bg-amber-600 hover:text-white text-amber-400 px-3 py-2 rounded-xl text-xs font-bold transition-all border border-slate-600 flex items-center gap-1"
                        >
                          <span>✏️ Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(id, p.name)}
                          className="bg-slate-900 hover:bg-red-600 text-red-400 hover:text-white p-2 rounded-xl text-xs font-bold transition-all border border-slate-700"
                          title="Delete Item"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;