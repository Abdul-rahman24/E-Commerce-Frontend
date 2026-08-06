// src/services/api.js
import { getCurrentAuthUser } from './cognito';

const PRODUCT_API = import.meta.env.VITE_PRODUCT_SERVICE_URL?.replace(/\/+$/, '');
const CART_API = import.meta.env.VITE_CART_SERVICE_URL?.replace(/\/+$/, '');
const ORDER_API = import.meta.env.VITE_ORDER_SERVICE_URL?.replace(/\/+$/, '');
const PAYMENT_API = import.meta.env.VITE_PAYMENT_SERVICE_URL?.replace(/\/+$/, '');
const SEARCH_API = import.meta.env.VITE_SEARCH_SERVICE_URL?.replace(/\/+$/, ''); 
const INVENTORY_API = import.meta.env.VITE_INVENTORY_SERVICE_URL?.replace(/\/+$/, '') || "https://owyllwzwo5.execute-api.ap-southeast-1.amazonaws.com";

// Helper to safely parse FastAPI/Pydantic 422 Validation Arrays
const parseApiError = (errData) => {
  if (errData?.detail) {
    if (Array.isArray(errData.detail)) {
      return errData.detail.map(e => `${e.loc?.join('.') || 'Field'}: ${e.msg}`).join(' | ');
    }
    return typeof errData.detail === 'string' ? errData.detail : JSON.stringify(errData.detail);
  }
  return errData?.error || "An unknown server error occurred.";
};

export const getUserId = async () => {
  try {
    const user = await getCurrentAuthUser();
    if (user && user.userId) return user.userId; 
  } catch (error) {
    console.warn("Cognito session check failed, using fallback ID");
  }
  
  let userId = localStorage.getItem('guest_user_id');
  if (!userId) {
    userId = `guest_${crypto.randomUUID().replaceAll('-', '').substring(0, 13)}`;
    localStorage.setItem('guest_user_id', userId);
  }
  return userId;
};

export const fetchCart = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}`, { headers: { 'x-user-id': userId } });
    return await response.json();
  } catch (error) {
    return { items: [] };
  }
};

export const fetchProducts = async () => {
  try {
    const response = await fetch(PRODUCT_API);
    if (!response.ok) throw new Error("Network response was not ok");
    return await response.json();
  } catch (error) {
    return [];
  }
};

export const addToCart = async (productId, quantity = 1) => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}/items`, { 
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ product_id: productId, quantity })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(parseApiError(data));
    return data;
  } catch (error) {
    return { error: error.message }; 
  }
};

export const removeFromCart = async (productId) => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}/items/${productId}`, {
      method: 'DELETE',
      headers: { 'x-user-id': userId }
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(parseApiError(errorData));
    }
    return await response.json();
  } catch (error) {
    return { error: error.message };
  }
};

export const checkoutCart = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(ORDER_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(parseApiError(data));
    return data;
  } catch (error) {
    return { error: error.message };
  }
};

export const clearCart = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId }
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(parseApiError(errorData));
    }
    return await response.json().catch(() => ({ success: true }));
  } catch (error) {
    return { error: error.message };
  }
};

export const fetchUserOrders = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${ORDER_API}/orders`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId }
    });
    if (!response.ok) throw new Error("Failed to fetch orders");
    const data = await response.json();
    return data.orders || data || [];
  } catch (error) {
    return [];
  }
};

export const processPayment = async (orderId, amount, paymentMethod = "CREDIT_CARD") => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${PAYMENT_API}/pay`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ order_id: orderId, amount: Number(amount), payment_method: paymentMethod })
    });
    
    const rawText = await response.text();
    let data = {};
    if (rawText) {
      try { data = JSON.parse(rawText); } catch (err) { throw new Error(`Server error: ${rawText.slice(0, 50)}`); }
    }
    
    if (!response.ok) throw new Error(parseApiError(data) || `Payment failed (HTTP ${response.status})`);
    
    await updateOrderStatus(orderId, "PAID");
    await clearCart();
    return data;
  } catch (error) {
    return { error: error.message };
  }
};

export const searchCatalog = async (filters = {}) => {
  try {
    const { query = "", category = "", minPrice = "", maxPrice = "", inStock = false, sortBy = "" } = filters;
    const params = new URLSearchParams();
    if (query.trim()) params.append("q", query.trim());
    if (category && category !== "ALL") params.append("category", category);
    if (minPrice !== "") params.append("min_price", minPrice);
    if (maxPrice !== "") params.append("max_price", maxPrice);
    if (inStock) params.append("in_stock", "true");
    if (sortBy) params.append("sort_by", sortBy);

    const queryString = params.toString();
    const endpoint = queryString ? `${SEARCH_API}/v1/search?${queryString}` : `${SEARCH_API}/v1/search`;
    
    const response = await fetch(endpoint, { method: 'GET', headers: { 'Content-Type': 'application/json' } });
    if (!response.ok) throw new Error(`Search failed with HTTP status ${response.status}`);
    
    const data = await response.json();
    return data?.data || data?.items || data?.products || (Array.isArray(data) ? data : []);
  } catch (error) {
    return []; 
  }
};

export const updateOrderStatus = async (orderId, status = "PAID") => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${ORDER_API}/${orderId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ status })
    });
    return await response.json();
  } catch (error) {
    return { error: error.message };
  }
};

export const createProduct = async (productData) => {
  const userId = await getUserId();
  try {
    // 💡 FIX: Restored SKU generation to strictly satisfy your backend CreateProductDTO requirements.
    const generatedSku = productData.sku || `SKU-${Date.now().toString().slice(-6)}`;

    const payload = {
      sku: generatedSku,
      name: productData.name,
      description: productData.description || "High-performance item engineered for reliability.",
      category: productData.category || "Electronics",
      brand: productData.brand || "IDP Originals",
      price: Number(productData.price),
      currency: "USD",
      images: productData.image_url ? [productData.image_url] : ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"],
      attributes: {
        specs: productData.description || "",
        created_by: "Admin Portal"
      }
    };

    const response = await fetch(PRODUCT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      // 💡 FIX: Safely parse Pydantic validation arrays
      throw new Error(parseApiError(errData) || `Create failed (HTTP ${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.error("Admin create product error:", error.message);
    return { error: error.message };
  }
};

export const updateProduct = async (productId, productData) => {
  const userId = await getUserId();
  try {
    const payload = {
      name: productData.name,
      description: productData.description,
      price: Number(productData.price),
      status: "ACTIVE",
      category: productData.category,
      attributes: productData.attributes
    };

    if (productData.image_url || (productData.images && productData.images.length > 0)) {
       payload.images = productData.images || [productData.image_url];
    }

    const response = await fetch(`${PRODUCT_API}/${productId}`, {
      method: 'PATCH', 
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(parseApiError(errData) || `Update failed (HTTP ${response.status})`);
    }
    
    if (response.status === 204) return { success: true };
    return await response.json().catch(() => ({ success: true }));
  } catch (error) {
    return { error: error.message };
  }
};

const getCleanInventoryUrl = () => {
  if (INVENTORY_API.endsWith('/v1/inventory')) return INVENTORY_API;
  return `${INVENTORY_API}/v1/inventory`;
};

// 💡 Maintains the Absolute Stock Override fix to prevent delta-math bugs
export const overrideInventoryStock = async (productId, absoluteStock) => {
  const userId = await getUserId();
  const cleanUrl = getCleanInventoryUrl();
  const targetStock = Math.round(Number(absoluteStock || 0));

  const headers = { 'Content-Type': 'application/json', 'x-user-id': userId, 'x-admin-request': 'true' };

  try {
    const initRes = await fetch(`${cleanUrl}/initialize`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ product_id: productId }) 
    });
    
    if (!initRes.ok) throw new Error(`Backend Reset Failed (HTTP ${initRes.status})`);

    if (targetStock > 0) {
      const restockRes = await fetch(`${cleanUrl}/restock`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ product_id: productId, quantity: targetStock })
      });
      if (!restockRes.ok) throw new Error(`Exact Restock failed (HTTP ${restockRes.status})`);
    }

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};

export const deleteProduct = async (productId) => {
  const userId = await getUserId();
  const cleanInvUrl = getCleanInventoryUrl();
  
  try {
    const productResponse = await fetch(`${PRODUCT_API}/${productId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId, 'x-admin-request': 'true' }
    });

    if (!productResponse.ok) {
      const errData = await productResponse.json().catch(() => ({}));
      throw new Error(parseApiError(errData) || `DB Delete Failed (HTTP ${productResponse.status})`);
    }

    const inventoryDeleteUrl = `${cleanInvUrl}/${productId}`;
    await fetch(inventoryDeleteUrl, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId, 'x-admin-request': 'true' }
    }).catch(() => {}); // Fire and forget inventory cleanup

    return { success: true };
  } catch (error) {
    return { error: error.message };
  }
};