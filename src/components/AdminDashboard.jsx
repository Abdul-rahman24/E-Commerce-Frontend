// src/components/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { fetchProducts, createProduct, updateProduct, deleteProduct, overrideInventoryStock } from '../services/api';

const AdminDashboard = ({ onBackToStore }) => {
  const [activeTab, setActiveTab] = useState('OVERVIEW'); // OVERVIEW, CREATE, EDIT
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState({ type: '', text: '' });
  
  // Asynchronous Non-Blocking States
  const [isCreating, setIsCreating] = useState(false);
  const [savingIds, setSavingIds] = useState({});
  const [deletingIds, setDeletingIds] = useState({});

  // Form States
  const initialForm = { name: '', price: '', stock: 0, brand: 'IDP Originals', category: 'Electronics', sku: '', image_url: '', description: '' };
  const [createForm, setCreateForm] = useState(initialForm);
  
  const [expandedEditId, setExpandedEditId] = useState(null);
  const [editForm, setEditForm] = useState(initialForm);

  const showNotice = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice({ type: '', text: '' }), 5000);
  };

  const extractRealStock = (p) => {
    if (!p) return 0;
    return Math.round(Number(p.availableQuantity ?? p.available_quantity ?? p.attributes?.availableQuantity ?? p.attributes?.stock ?? p.stock ?? p.quantity ?? 0));
  };

  const loadCatalogData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetchProducts();
      const arr = res?.data || res?.products || (Array.isArray(res) ? res : []);
      setProducts(arr);
    } catch (err) {
      if (!silent) showNotice('error', 'Database sync failed. Please check network connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCatalogData();
  }, []);

  // ================= ACTION HANDLERS =================

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    
    // Snapshot the form data so the user can immediately start typing a new one
    const dataToSubmit = { ...createForm };
    setCreateForm(initialForm); 
    
    try {
      const res = await createProduct(dataToSubmit);
      if (res && res.error) throw new Error(res.error);
      
      const createdProductId = res.id || res._id || res.productId || res.product_id || dataToSubmit.sku;
      const targetStock = Number(dataToSubmit.stock);

      // Async AWS Background Delay for Inventory Initialization
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      if (targetStock > 0) {
         await overrideInventoryStock(createdProductId, targetStock);
      }
      
      showNotice('success', `🚀 Product "${dataToSubmit.name}" successfully created.`);
      loadCatalogData(true);
    } catch (err) {
      showNotice('error', `Failed to create product: ${err.message}`);
    } finally {
      setIsCreating(false);
    }
  };

  const initiateEdit = (product) => {
    const id = product.product_id || product.productId || product.id;
    setExpandedEditId(expandedEditId === id ? null : id); // Toggle open/close
    
    setEditForm({
      name: product.name || '',
      price: product.price || '',
      stock: extractRealStock(product),
      brand: product.brand || product.attributes?.brand || 'IDP Originals',
      category: product.category || 'Electronics',
      sku: product.sku || '',
      image_url: (product.images && product.images[0]) || product.image_url || '',
      description: product.description || product.attributes?.specs || ''
    });
  };

  const handleEditSave = async (id, productName) => {
    // 1. Snapshot the data and close the form instantly (Non-blocking UX)
    const dataToSave = { ...editForm };
    setExpandedEditId(null);
    setSavingIds(prev => ({ ...prev, [id]: true })); // Show spinner for this specific row

    try {
      const targetStock = Number(dataToSave.stock);
      
      // Fire both backend updates concurrently for speed
      await Promise.all([
        updateProduct(id, {
          ...dataToSave,
          attributes: { brand: dataToSave.brand, specs: dataToSave.description }
        }),
        overrideInventoryStock(id, targetStock)
      ]);
      
      showNotice('success', `💾 "${productName}" updated successfully.`);
      loadCatalogData(true); // Silently refresh data
    } catch (err) {
      showNotice('error', `Update failed for ${productName}: ${err.message}`);
    } finally {
      setSavingIds(prev => ({ ...prev, [id]: false })); // Hide spinner
    }
  };

  const handleDelete = async (productId, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete ${name}?`)) return;
    
    setDeletingIds(prev => ({ ...prev, [productId]: true }));
    try {
      await overrideInventoryStock(productId, 0); 
      const res = await deleteProduct(productId);
      if (res && res.error) throw new Error(res.error);
      
      showNotice('success', `🗑️ "${name}" deleted successfully.`);
      loadCatalogData(true);
    } catch (err) {
      showNotice('error', err.message);
    } finally {
      setDeletingIds(prev => ({ ...prev, [productId]: false }));
    }
  };

  // ================= RENDER HELPERS =================

  const totalStock = products.reduce((acc, p) => acc + extractRealStock(p), 0);
  const lowStockItems = products.filter(p => extractRealStock(p) > 0 && extractRealStock(p) < 10).length;
  const outOfStockItems = products.filter(p => extractRealStock(p) <= 0).length;

  return (
    <div className="flex h-screen bg-slate-50 font-sans overflow-hidden text-slate-900">
      
      {/* Professional Sidebar */}
      <aside className="w-64 bg-[#0B1120] text-slate-300 flex flex-col shadow-2xl z-20">
        <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
          <div className="h-8 w-8 bg-indigo-500 rounded-lg flex items-center justify-center font-black text-white shadow-lg shadow-indigo-500/30">IDP</div>
          <span className="font-bold tracking-wide text-sm text-white">Admin Portal</span>
        </div>
        <nav className="flex-1 p-4 space-y-1.5 mt-2">
          <button onClick={() => setActiveTab('OVERVIEW')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'OVERVIEW' ? 'bg-indigo-600/10 text-indigo-400' : 'hover:bg-slate-800/50 hover:text-white'}`}>
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
             Overview
          </button>
          <button onClick={() => setActiveTab('CREATE')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'CREATE' ? 'bg-indigo-600/10 text-indigo-400' : 'hover:bg-slate-800/50 hover:text-white'}`}>
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
             Create Product
          </button>
          <button onClick={() => setActiveTab('EDIT')} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'EDIT' ? 'bg-indigo-600/10 text-indigo-400' : 'hover:bg-slate-800/50 hover:text-white'}`}>
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
             Edit Product
          </button>
        </nav>
        <div className="p-5 border-t border-slate-800/80">
          <button onClick={onBackToStore} className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2">
            ← Exit to Store
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Top Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 h-20 flex items-center justify-between px-10 z-10 sticky top-0">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {activeTab === 'OVERVIEW' ? 'System Overview' : activeTab === 'CREATE' ? 'Create New Product' : 'Master Catalog Editing'}
            </h2>
            <p className="text-xs font-semibold text-slate-500 mt-0.5">Real-time synchronization with AWS DynamoDB</p>
          </div>
          <button onClick={() => loadCatalogData(false)} disabled={loading} className="text-sm font-bold text-indigo-600 hover:text-white hover:bg-indigo-600 bg-indigo-50 border border-indigo-100 px-5 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-2">
            {loading ? <div className="h-4 w-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <span>↻ Force Sync</span>}
          </button>
        </header>

        {/* Scrollable Workspace */}
        <div className="flex-1 overflow-y-auto p-10 relative">
          
          {notice.text && (
            <div className={`fixed bottom-8 right-8 z-50 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-fadeIn border border-white/10 backdrop-blur-md ${notice.type === 'error' ? 'bg-red-950/90 text-red-200' : 'bg-slate-900/90 text-emerald-300'}`}>
              <span className="text-sm font-bold">{notice.text}</span>
              <button onClick={() => setNotice({ type: '', text: '' })} className="hover:opacity-70 text-lg">✕</button>
            </div>
          )}

          {/* ===================== OVERVIEW TAB ===================== */}
          {activeTab === 'OVERVIEW' && (
             <div className="max-w-7xl mx-auto space-y-8 animate-fadeIn">
                
                {/* Statistics Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-center">
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Total SKUs</p>
                    <h3 className="text-4xl font-black text-slate-900">{products.length}</h3>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-center">
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Total Units In Stock</p>
                    <h3 className="text-4xl font-black text-indigo-600">{totalStock}</h3>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-center">
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Low Stock Alerts</p>
                    <h3 className="text-4xl font-black text-amber-500">{lowStockItems}</h3>
                  </div>
                  <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col justify-center">
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Out of Stock</p>
                    <h3 className="text-4xl font-black text-red-500">{outOfStockItems}</h3>
                  </div>
                </div>
                
                {/* Full Data Table */}
                <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                  <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h3 className="text-base font-black text-slate-900">Master Product List</h3>
                    <button onClick={() => setActiveTab('CREATE')} className="text-xs font-bold text-indigo-600 hover:underline">
                      + Add New Product
                    </button>
                  </div>
                  
                  {loading ? (
                    <div className="py-24 text-center text-slate-400 font-bold text-sm">Syncing with AWS...</div>
                  ) : products.length === 0 ? (
                    <div className="py-24 text-center text-slate-400 font-bold text-sm">No products found in catalog.</div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white">
                            <th className="px-8 py-4">Product Info</th>
                            <th className="px-6 py-4">SKU / ID</th>
                            <th className="px-6 py-4">Price</th>
                            <th className="px-6 py-4">Live Stock</th>
                            <th className="px-8 py-4 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {products.map((p) => {
                            const id = p.product_id || p.productId || p.id;
                            const stock = extractRealStock(p);
                            const imageUrl = (p.images && p.images[0]) || p.image_url || p.image || p.attributes?.image_url;

                            return (
                              <tr key={id} className="hover:bg-slate-50/80 transition-colors">
                                <td className="px-8 py-4 flex items-center gap-5">
                                  <div className="h-12 w-12 bg-white rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-sm">
                                    {imageUrl ? <img src={imageUrl} alt={p.name} className="h-full w-full object-cover" /> : <span className="text-[8px] font-bold text-slate-300">IMG</span>}
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-slate-900 line-clamp-1">{p.name}</p>
                                    <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-wider mt-1">{p.category}</p>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-xs font-mono font-medium text-slate-500">{p.sku || id.slice(0, 8)}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-sm font-bold text-slate-900">${Number(p.price || 0).toFixed(2)}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className={`text-sm font-bold ${stock > 10 ? 'text-slate-900' : stock > 0 ? 'text-amber-600' : 'text-red-500'}`}>{stock} Units</span>
                                </td>
                                <td className="px-8 py-4 text-right">
                                  {stock > 10 ? (
                                    <span className="inline-flex bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">In Stock</span>
                                  ) : stock > 0 ? (
                                    <span className="inline-flex bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">Low Stock</span>
                                  ) : (
                                    <span className="inline-flex bg-red-50 text-red-600 border border-red-200 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">Sold Out</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
             </div>
          )}

          {/* ===================== CREATE PRODUCT TAB ===================== */}
          {activeTab === 'CREATE' && (
            <div className="max-w-4xl mx-auto animate-fadeIn">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50">
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Create New Product</h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">Fill out the details below. Inventory will be initialized automatically.</p>
                </div>
                
                <form onSubmit={handleCreateSubmit} className="p-10 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Product Title *</label>
                      <input type="text" required value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-semibold transition-all shadow-sm" placeholder="Premium Wireless Headphones" />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Price (USD) *</label>
                      <input type="number" step="0.01" required value={createForm.price} onChange={(e) => setCreateForm({ ...createForm, price: e.target.value })} className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-semibold transition-all shadow-sm" placeholder="99.99" />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Initial Stock 📦</label>
                      <input type="number" required value={createForm.stock} onChange={(e) => setCreateForm({ ...createForm, stock: e.target.value })} className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-bold text-indigo-600 transition-all shadow-sm" placeholder="100" />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Brand *</label>
                      <input type="text" required value={createForm.brand} onChange={(e) => setCreateForm({ ...createForm, brand: e.target.value })} className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-semibold transition-all shadow-sm" />
                    </div>

                    <div>
                      <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Category *</label>
                      <input type="text" required value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })} className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-semibold transition-all shadow-sm" />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Image Link (URL)</label>
                      <input type="text" value={createForm.image_url} onChange={(e) => setCreateForm({ ...createForm, image_url: e.target.value })} className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-mono transition-all shadow-sm" placeholder="https://..." />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Detailed Description *</label>
                      <textarea rows="4" required value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} className="w-full px-5 py-3.5 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-semibold transition-all shadow-sm" placeholder="Product features and specifications..."></textarea>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100">
                    <button type="submit" disabled={isCreating} className="w-full md:w-auto md:px-12 py-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black rounded-xl shadow-lg shadow-indigo-600/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3">
                      {isCreating ? (
                         <><div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Initializing Product & DB...</span></>
                      ) : (
                         <span>🚀 Publish Product</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* ===================== EDIT PRODUCT TAB ===================== */}
          {activeTab === 'EDIT' && (
            <div className="max-w-6xl mx-auto animate-fadeIn">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                  <div>
                     <h3 className="text-base font-black text-slate-900">Editable Catalog</h3>
                     <p className="text-xs font-medium text-slate-500 mt-1">Expand any row to modify details and adjust live stock simultaneously.</p>
                  </div>
                </div>
                
                {loading && products.length === 0 ? (
                  <div className="py-24 text-center text-slate-400 font-bold text-sm">Loading editable rows...</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-white border-b border-slate-200 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          <th className="px-8 py-5">Product Target</th>
                          <th className="px-6 py-5">System ID</th>
                          <th className="px-6 py-5">Status</th>
                          <th className="px-8 py-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {products.map((p) => {
                          const id = p.product_id || p.productId || p.id;
                          const imageUrl = (p.images && p.images[0]) || p.image_url || p.image || p.attributes?.image_url;
                          const isExpanded = expandedEditId === id;
                          const isSaving = savingIds[id];
                          const isDeleting = deletingIds[id];

                          return (
                            <React.Fragment key={id}>
                              {/* Main View Row */}
                              <tr className={`transition-colors ${isExpanded ? 'bg-indigo-50/30' : 'hover:bg-slate-50/80'}`}>
                                <td className="px-8 py-4 flex items-center gap-5">
                                  <div className="h-10 w-10 bg-white rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-sm">
                                    {imageUrl ? <img src={imageUrl} alt={p.name} className="h-full w-full object-cover" /> : <span className="text-[8px] font-bold text-slate-300">IMG</span>}
                                  </div>
                                  <div className="flex flex-col gap-0.5">
                                    <div className="flex items-center gap-2">
                                       <span className="text-sm font-bold text-slate-900">{p.name}</span>
                                       {/* 💡 NON-BLOCKING SPINNER UI */}
                                       {isSaving && <span className="flex items-center gap-1.5 text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full"><div className="h-3 w-3 border-[1.5px] border-indigo-600 border-t-transparent rounded-full animate-spin"></div>Saving...</span>}
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-400">${Number(p.price || 0).toFixed(2)}</span>
                                  </div>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="text-xs font-mono font-medium text-slate-500">{p.sku || id.slice(0, 8)}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="inline-flex items-center gap-1.5">
                                     <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
                                     <span className="text-xs font-bold text-slate-600">Active</span>
                                  </span>
                                </td>
                                <td className="px-8 py-4 text-right">
                                  <div className="flex items-center justify-end gap-3">
                                    <button 
                                      onClick={() => initiateEdit(p)}
                                      disabled={isSaving || isDeleting}
                                      className={`px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-sm ${isExpanded ? 'bg-slate-200 text-slate-700' : 'bg-white border border-slate-200 text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200'}`}
                                    >
                                      {isExpanded ? 'Close Form' : '✏️ Edit'}
                                    </button>
                                    <button 
                                       onClick={() => handleDelete(id, p.name)} 
                                       disabled={isSaving || isDeleting}
                                       className="text-slate-400 hover:text-red-600 p-1.5 transition-colors disabled:opacity-50"
                                    >
                                      {isDeleting ? <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div> : <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>}
                                    </button>
                                  </div>
                                </td>
                              </tr>

                              {/* Expanded Edit Form Row */}
                              {isExpanded && (
                                <tr>
                                  <td colSpan="4" className="p-0 border-b border-indigo-100">
                                    <div className="bg-indigo-50/40 px-10 py-8 animate-fadeIn">
                                      <h4 className="text-xs font-black text-indigo-800 uppercase tracking-widest mb-6 flex items-center gap-2">
                                        <span>⚙️</span> Modifying: {p.name}
                                      </h4>
                                      
                                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        <div>
                                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Name</label>
                                          <input type="text" value={editForm.name} onChange={(e) => setEditForm({...editForm, name: e.target.value})} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-semibold shadow-sm" />
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Price ($)</label>
                                          <input type="number" step="0.01" value={editForm.price} onChange={(e) => setEditForm({...editForm, price: e.target.value})} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-semibold shadow-sm" />
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Live Stock 📦</label>
                                          <input type="number" value={editForm.stock} onChange={(e) => setEditForm({...editForm, stock: e.target.value})} className="w-full px-3 py-2.5 rounded-lg border border-amber-300 bg-amber-50 focus:ring-2 focus:ring-amber-500 text-sm font-bold text-amber-900 shadow-sm" />
                                        </div>
                                        <div>
                                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Category</label>
                                          <input type="text" value={editForm.category} onChange={(e) => setEditForm({...editForm, category: e.target.value})} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-semibold shadow-sm" />
                                        </div>
                                        <div className="md:col-span-2">
                                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Image URL</label>
                                          <input type="text" value={editForm.image_url} onChange={(e) => setEditForm({...editForm, image_url: e.target.value})} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-mono text-slate-600 shadow-sm" />
                                        </div>
                                        <div className="md:col-span-3">
                                          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Description</label>
                                          <textarea rows="2" value={editForm.description} onChange={(e) => setEditForm({...editForm, description: e.target.value})} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-semibold shadow-sm"></textarea>
                                        </div>
                                      </div>
                                      
                                      <div className="mt-6 flex justify-end gap-3">
                                        <button onClick={() => setExpandedEditId(null)} className="px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                                        <button onClick={() => handleEditSave(id, p.name)} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-lg shadow-md transition-colors flex items-center gap-2">
                                          💾 Apply Changes
                                        </button>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;