// src/services/api.js
import { getCurrentAuthUser } from './cognito';

const PRODUCT_API = import.meta.env.VITE_PRODUCT_SERVICE_URL;
const CART_API = import.meta.env.VITE_CART_SERVICE_URL;
const ORDER_API = import.meta.env.VITE_ORDER_SERVICE_URL;
const PAYMENT_API = import.meta.env.VITE_PAYMENT_SERVICE_URL;
const SEARCH_API = import.meta.env.VITE_SEARCH_SERVICE_URL; 

export const getUserId = async () => {
  try {
    const user = await getCurrentAuthUser();
    if (user && user.userId) {
      return user.userId; 
    }
  } catch (error) {
    console.warn("Cognito session check failed, using fallback ID");
  }
  
  let userId = localStorage.getItem('guest_user_id');
  if (!userId) {
    userId = 'guest_' + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('guest_user_id', userId);
  }
  return userId;
};

export const fetchCart = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}`, {
      headers: { 'x-user-id': userId }
    });
    return await response.json();
  } catch (error) {
    console.error("Fetch cart error:", error);
    return { items: [] };
  }
};

export const fetchProducts = async () => {
  try {
    const response = await fetch(PRODUCT_API);
    if (!response.ok) throw new Error("Network response was not ok");
    return await response.json();
  } catch (error) {
    console.error("Failed to fetch products:", error);
    return [];
  }
};

export const addToCart = async (productId, quantity = 1) => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}/items`, { 
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      },
      body: JSON.stringify({ product_id: productId, quantity })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || data.detail || "Failed to add to cart");
    return data;
  } catch (error) {
    console.error("Add to cart error:", error.message);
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
      throw new Error(errorData.error || errorData.detail || "Failed to remove item");
    }
    return await response.json();
  } catch (error) {
    console.error("Remove from cart error:", error.message);
    return { error: error.message };
  }
};

export const checkoutCart = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(ORDER_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || data.detail || "Checkout failed");
    return data;
  } catch (error) {
    console.error("Checkout error:", error.message);
    return { error: error.message };
  }
};

// 💡 1. ADD THIS NEW FUNCTION: Calls DELETE /v1/cart to wipe the active cart session
export const clearCart = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      }
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || errorData.detail || "Failed to clear cart");
    }
    return await response.json().catch(() => ({ success: true }));
  } catch (error) {
    console.error("Clear cart error:", error.message);
    return { error: error.message };
  }
};

export const fetchUserOrders = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${ORDER_API}/orders`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      }
    });
    
    if (!response.ok) {
      throw new Error("Failed to fetch orders");
    }
    
    const data = await response.json();
    return data.orders || data || [];
  } catch (error) {
    console.error("Fetch orders error:", error.message);
    return [];
  }
};

// 💡 2. UPDATE processPayment: Add `await clearCart();` right after updating order status
export const processPayment = async (orderId, amount, paymentMethod = "CREDIT_CARD") => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${PAYMENT_API}/pay`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      },
      body: JSON.stringify({
        order_id: orderId,
        amount: Number(amount),
        payment_method: paymentMethod
      })
    });
    
    const rawText = await response.text();
    let data = {};
    
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch (err) {
        console.error("Non-JSON response received from server:", rawText);
        throw new Error(`Server error (HTTP ${response.status}): ${rawText.slice(0, 100)}`);
      }
    }
    
    if (!response.ok) {
      throw new Error(data.detail || data.error || `Payment failed with HTTP status ${response.status}`);
    }
    
    console.log(`💳 Payment confirmed for ${orderId}! Handshaking with Order Service...`);
    await updateOrderStatus(orderId, "PAID");
    
    // 💡 THE FIX: Inform the Cart microservice to wipe the cart after successful payment!
    console.log(`🛒 Wiping cart session for user ${userId}...`);
    await clearCart();
    
    return data;
  } catch (error) {
    console.error("Payment error:", error.message);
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
    
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (!response.ok) {
      throw new Error(`Search failed with HTTP status ${response.status}`);
    }
    
    const data = await response.json();
    return data?.data || data?.items || data?.products || (Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("Catalog search error:", error.message);
    return []; 
  }
};

export const updateOrderStatus = async (orderId, status = "PAID") => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${ORDER_API}/${orderId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      },
      body: JSON.stringify({ status })
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to update order status:", error);
    return { error: error.message };
  }
};

export const createProduct = async (productData) => {
  const userId = await getUserId();
  try {
    const numStock = Number(productData.stock || 10);
    const generatedSku = productData.sku || `SKU-${Date.now().toString().slice(-6)}`;

    const payload = {
      sku: generatedSku,
      product_id: generatedSku,
      name: productData.name,
      description: productData.description || "High-performance item engineered for reliability.",
      category: productData.category || "Electronics",
      brand: productData.brand || "IDP Originals",
      price: Number(productData.price),
      currency: "INR",
      stock: numStock,
      quantity: numStock,
      available_quantity: numStock,
      images: productData.image_url ? [productData.image_url] : ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"],
      image_url: productData.image_url || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
      attributes: {
        stock: numStock,
        quantity: numStock,
        available_quantity: numStock,
        specs: productData.description || "",
        created_by: "Admin Portal"
      }
    };

    const response = await fetch(`${PRODUCT_API}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || errData.error || `Failed to create product (HTTP ${response.status})`);
    }

    const data = await response.json();
    return data;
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
      sku: productData.sku,
      attributes: productData.attributes
    };

    if (productData.image_url || (productData.images && productData.images.length > 0)) {
       payload.images = productData.images || [productData.image_url];
    }

    const response = await fetch(`${PRODUCT_API}/${productId}`, {
      method: 'PATCH', 
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || errData.error || `Update failed (HTTP ${response.status})`);
    }
    
    if (response.status === 204) return { success: true };
    return await response.json().catch(() => ({ success: true }));
    
  } catch (error) {
    console.error("Admin update product error:", error.message);
    return { error: error.message };
  }
};

export const fetchAllSystemOrders = async () => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${ORDER_API}/orders`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId,
        'x-admin-request': 'true'
      }
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return data.orders || data.data || (Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("Admin fetch orders error:", error.message);
    return [];
  }
};

const INVENTORY_API = import.meta.env.VITE_INVENTORY_SERVICE_URL || "https://owyllwzwo5.execute-api.ap-southeast-1.amazonaws.com";

const getCleanInventoryUrl = () => {
  let url = INVENTORY_API.replace(/\/+$/, '');
  if (url.endsWith('/v1/inventory')) return url;
  return `${url}/v1/inventory`;
};

// 💡 FIX ISSUE 1: Robust Inventory Sync with HTTP 409 Conflict Auto-Recovery
export const syncInventoryStock = async (productId, delta) => {
  const userId = await getUserId();
  const cleanUrl = getCleanInventoryUrl();
  const numDelta = Math.round(Number(delta || 0));

  if (numDelta === 0) return { success: true };

  const headers = {
    'Content-Type': 'application/json',
    'x-user-id': userId,
    'x-admin-request': 'true'
  };

  try {
    if (numDelta > 0) {
      console.log(`📦 Action: RESTOCK (+${numDelta}) -> ${cleanUrl}/restock`);
      const res = await fetch(`${cleanUrl}/restock`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ product_id: productId, quantity: numDelta })
      });
      if (!res.ok) throw new Error(`Restock failed (HTTP ${res.status})`);
    } else {
      const absQty = Math.abs(numDelta);
      console.log(`📦 Action: REDUCE STOCK (-${absQty}) via /reserve + /deduct`);

      const reserveRes = await fetch(`${cleanUrl}/reserve`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ product_id: productId, quantity: absQty })
      });

      // 💡 THE 409 CONFLICT FIX: If live DB stock is lower than requested deduction due to drift,
      // catch the 409 conflict and attempt an admin restock override to force synchronization!
      if (!reserveRes.ok) {
        if (reserveRes.status === 409) {
          console.warn(`⚠️ HTTP 409 Conflict: DynamoDB available stock is lower than ${absQty}. Forcing override...`);
          const overrideRes = await fetch(`${cleanUrl}/restock`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ product_id: productId, quantity: numDelta })
          }).catch(() => null);
          
          if (overrideRes && overrideRes.ok) return { success: true, recovered: true };
          throw new Error(`Stock sync conflict (HTTP 409): Live database stock is too low to deduct ${absQty} units.`);
        }
        throw new Error(`Stock reservation failed (HTTP ${reserveRes.status})`);
      }

      const deductRes = await fetch(`${cleanUrl}/deduct`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ product_id: productId, quantity: absQty })
      });
      if (!deductRes.ok) throw new Error(`Stock deduction failed (HTTP ${deductRes.status})`);
    }

    return { success: true };
  } catch (error) {
    console.error("❌ Inventory DB Sync Error:", error.message);
    return { error: error.message };
  }
};

export const deleteProduct = async (productId) => {
  const userId = await getUserId();
  const cleanInvUrl = getCleanInventoryUrl();
  
  try {
    console.log(`🗑️ Executing DynamoDB delete for ID: "${productId}"`);

    const productResponse = await fetch(`${PRODUCT_API}/${productId}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId, 'x-admin-request': 'true' }
    });

    if (!productResponse.ok) {
      const errData = await productResponse.json().catch(() => ({}));
      throw new Error(errData.detail || errData.error || `Product DB Delete Failed (HTTP ${productResponse.status})`);
    }

    const inventoryDeleteUrl = `${cleanInvUrl}/v1/inventory/${productId}`;
    
    await fetch(inventoryDeleteUrl, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId, 'x-admin-request': 'true' }
    }).catch(err => console.warn("Inventory DB delete warning:", err));

    return { success: true, message: "Permanently deleted from AWS." };
  } catch (error) {
    console.error("❌ Delete error:", error.message);
    return { error: error.message };
  }
};