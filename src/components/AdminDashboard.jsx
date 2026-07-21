// src/components/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { fetchProducts, createProduct, updateProduct } from '../services/api';

const AdminDashboard = ({ onBackToStore }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notification, setNotification] = useState({ type: '', message: '' });

  // Inventory Editing & Image Upload State
  const [editingId, setEditingId] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [formState, setFormState] = useState({
    name: '',
    sku: '',
    price: '',
    brand: 'IDP Originals',
    category: 'Electronics',
    stock: '25',
    description: '',
    image_url: ''
  });

  const loadCatalogData = async () => {
    setLoading(true);
    try {
      const prodData = await fetchProducts();
      setProducts(prodData?.data || prodData?.products || (Array.isArray(prodData) ? prodData : []));
    } catch (err) {
      showNotice('error', 'Failed to synchronize catalog with AWS DynamoDB.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogData();
  }, []);

  const showNotice = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: '', message: '' }), 4000);
  };

  // 💡 250 KB SAFEGUARD: Protects DynamoDB 400KB item limit!
  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 250000) { 
        showNotice('error', '⚠️ Image too large! Please select a photo under 250 KB, or paste a direct web URL.');
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormState((prev) => ({ ...prev, image_url: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formState.name || !formState.price || !formState.brand) {
      showNotice('error', 'Product Name, Price, and Brand are mandatory fields.');
      return;
    }

    setActionLoading(true);
    try {
      if (editingId) {
        const res = await updateProduct(editingId, formState);
        if (res && res.error) throw new Error(res.error);
        showNotice('success', `💾 Successfully restocked and updated "${formState.name}"!`);
      } else {
        const res = await createProduct(formState);
        if (res && res.error) throw new Error(res.error);
        showNotice('success', `🎉 Published "${formState.name}" to DynamoDB catalog!`);
      }

      handleResetForm();
      await loadCatalogData();
    } catch (err) {
      showNotice('error', err.message || 'Failed to save product to cloud.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartEdit = (prod) => {
    const id = prod.product_id || prod.productId || prod.id;
    const stockVal = prod.attributes?.stock ?? (prod.available_quantity ?? (prod.stock ?? 10));
    const imgVal = prod.images && prod.images.length > 0 ? prod.images[0] : (prod.image_url || '');

    setEditingId(id);
    setImagePreview(imgVal);
    setFormState({
      name: prod.name || '',
      sku: prod.sku || `SKU-${id.slice(0, 6)}`,
      price: prod.price || '',
      brand: prod.brand || 'IDP Originals',
      category: prod.category || 'Electronics',
      stock: String(stockVal),
      description: prod.description || '',
      image_url: imgVal
    });
    showNotice('success', `✏️ Editing Mode: Updating SKU "${prod.name}"`);
  };

  const handleResetForm = () => {
    setEditingId(null);
    setImagePreview('');
    setFormState({ name: '', sku: '', price: '', brand: 'IDP Originals', category: 'Electronics', stock: '25', description: '', image_url: '' });
  };

  const totalStockCount = products.reduce((sum, p) => sum + Number(p.attributes?.stock ?? (p.available_quantity ?? (p.stock ?? 0))), 0);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[60vh] space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-sm font-semibold text-gray-500 animate-pulse">Synchronizing Catalog with AWS DynamoDB...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-200 pb-6 mb-8 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-slate-900 text-indigo-400 text-xs font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider">
              AWS Catalog Manager
            </span>
            <span className="h-2 w-2 rounded-full bg-green-500 animate-ping"></span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mt-2">Product & Inventory Portal</h1>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={loadCatalogData} className="p-2 text-gray-500 hover:text-indigo-600 border border-gray-200 rounded-lg hover:bg-gray-50 text-xs font-bold flex items-center gap-1">
            🔄 Refresh Catalog
          </button>
          <button onClick={onBackToStore} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all">
            ← Exit to Storefront
          </button>
        </div>
      </div>

      {notification.message && (
        <div className={`mb-6 p-4 rounded-lg text-sm font-semibold flex items-center justify-between shadow-sm animate-fadeIn ${
          notification.type === 'error' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-800 border border-green-200'
        }`}>
          <span>{notification.message}</span>
          <button onClick={() => setNotification({ type: '', message: '' })} className="font-bold ml-4">✕</button>
        </div>
      )}

      {/* Mini Stats Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Catalog SKUs</span>
            <p className="text-2xl font-extrabold text-gray-900 mt-0.5">{products.length} <span className="text-xs font-normal text-gray-500">items indexed</span></p>
          </div>
          <div className="text-3xl">📦</div>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex justify-between items-center">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Warehouse Stock Count</span>
            <p className="text-2xl font-extrabold text-indigo-600 mt-0.5">{totalStockCount} <span className="text-xs font-normal text-gray-500">units available</span></p>
          </div>
          <div className="text-3xl">🏬</div>
        </div>
      </div>

      {/* Main Grid: Form Left, Inventory Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Create / Edit Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-gray-200 shadow-sm self-start">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-extrabold text-gray-900">{editingId ? '✏️ Modify SKU Inventory' : '➕ Publish New SKU'}</h3>
            {editingId && (
              <button type="button" onClick={handleResetForm} className="text-xs text-red-600 hover:text-red-800 font-bold">
                ✕ Cancel Edit
              </button>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-6">{editingId ? `Updating stock & details for ID: ${editingId.slice(0, 8)}...` : 'Create a new product document in AWS DynamoDB.'}</p>
          
          <form onSubmit={handleSaveProduct} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Product Name *</label>
              <input
                type="text"
                required
                placeholder="e.g., Bose Noise Cancelling Headphones"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Sony, Apple, IDP"
                  value={formState.brand}
                  onChange={(e) => setFormState({ ...formState, brand: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Category *</label>
                <select
                  value={formState.category}
                  onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                >
                  <option value="Electronics">💻 Electronics</option>
                  <option value="Travel">🎒 Travel</option>
                  <option value="Home">☕ Home</option>
                  <option value="Fashion">👕 Fashion</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Price ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="299.99"
                  value={formState.price}
                  onChange={(e) => setFormState({ ...formState, price: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Stock Quantity</label>
                <input
                  type="number"
                  value={formState.stock}
                  onChange={(e) => setFormState({ ...formState, stock: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">SKU Code</label>
              <input
                type="text"
                disabled={!!editingId}
                placeholder="Auto-generated if blank"
                value={formState.sku}
                onChange={(e) => setFormState({ ...formState, sku: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-indigo-600 focus:outline-none disabled:bg-gray-200"
              />
            </div>

            {/* IMAGE UPLOAD SECTION (< 250KB SAFEGUARD) */}
            <div className="bg-gray-50 p-3 rounded-lg border border-dashed border-gray-300 space-y-2">
              <label className="block text-xs font-bold text-gray-700 uppercase">Product Image Upload (Max 250KB) 🖼️</label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="block w-full text-xs text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
                {imagePreview && (
                  <img src={imagePreview} alt="Preview" className="h-10 w-10 object-cover rounded border border-gray-300 shadow-sm flex-shrink-0" />
                )}
              </div>
              <input
                type="text"
                placeholder="Or paste direct web image URL here..."
                value={formState.image_url}
                onChange={(e) => { setFormState({ ...formState, image_url: e.target.value }); setImagePreview(e.target.value); }}
                className="w-full px-2.5 py-1.5 bg-white border border-gray-300 rounded text-xs text-gray-600 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Description *</label>
              <textarea
                rows="3"
                required
                placeholder="Enter detailed specifications..."
                value={formState.description}
                onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              ></textarea>
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className={`w-full py-3 font-bold text-sm rounded-lg shadow-md transition-all disabled:opacity-50 flex justify-center items-center mt-2 ${
                editingId ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
            >
              {actionLoading ? 'Synchronizing with DynamoDB...' : (editingId ? '💾 Save SKU Changes' : 'Publish Product to Catalog 🚀')}
            </button>
          </form>
        </div>

        {/* Live Inventory List */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden self-start">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <div>
              <h3 className="font-extrabold text-gray-900">Live Inventory Database</h3>
              <p className="text-xs text-gray-500">Click "✏️ Edit" to restock inventory or update pricing</p>
            </div>
            <span className="text-xs bg-gray-100 px-2.5 py-1 rounded font-bold text-gray-600">{products.length} SKUs</span>
          </div>
          <div className="max-h-[650px] overflow-y-auto divide-y divide-gray-100">
            {products.map((p, i) => {
              const stockVal = p.attributes?.stock ?? (p.available_quantity ?? (p.stock ?? 0));
              const id = p.product_id || p.productId || p.id || `item-${i}`;
              const isBeingEdited = editingId === id;

              return (
                <div key={i} className={`p-4 flex items-center justify-between transition-colors ${isBeingEdited ? 'bg-amber-50/80 border-l-4 border-amber-500' : 'hover:bg-gray-50'}`}>
                  <div className="flex items-center space-x-3">
                    {p.images && p.images[0] ? (
                      <img src={p.images[0]} alt="" className="h-12 w-12 object-cover rounded border border-gray-200" />
                    ) : (
                      <div className="h-12 w-12 bg-gray-100 rounded flex items-center justify-center text-[10px] font-bold text-gray-400">IMG</div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">{p.category || 'General'}</span>
                        <span className="text-[10px] bg-slate-100 text-slate-700 font-bold px-1.5 py-0.5 rounded">{p.brand || 'IDP'}</span>
                      </div>
                      <h4 className="font-bold text-gray-900 text-sm mt-0.5">{p.name}</h4>
                      <span className="text-[10px] font-mono text-gray-400">SKU: {p.sku || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <span className="block font-extrabold text-gray-900 text-sm">${Number(p.price || 0).toFixed(2)}</span>
                      <span className={`text-xs font-semibold ${stockVal <= 5 ? 'text-red-600 font-bold' : 'text-gray-500'}`}>
                        {stockVal} units left
                      </span>
                    </div>
                    <button
                      onClick={() => handleStartEdit(p)}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition-all shadow-sm ${
                        isBeingEdited ? 'bg-amber-600 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      {isBeingEdited ? 'Editing...' : '✏️ Edit SKU'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;