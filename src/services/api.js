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

// 1. FETCH CART (Fixed routing URL!)
export const fetchCart = async () => {
  const userId = await getUserId();
  try {
    // 💡 REMOVED '/items' from the URL so it calls GET /v1/cart directly!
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

// 2. ADD TO CART (Ensure method: 'POST' is included!)
export const addToCart = async (productId, quantity = 1) => {
  const userId = await getUserId();
  try {
    const response = await fetch(`${CART_API}/items`, { 
      method: 'POST', // 💡 IF THIS IS MISSING, IT DEFAULTS TO 'GET' AND THROWS 405!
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

// 3. REMOVE FROM CART (Updated with await!)
export const removeFromCart = async (productId) => {
  const userId = await getUserId(); // 💡 MUST HAVE AWAIT HERE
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

// 4. CHECKOUT (Updated with await!)
export const checkoutCart = async () => {
  const userId = await getUserId(); // 💡 MUST HAVE AWAIT HERE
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

// 5. FETCH USER ORDERS (New Function!)
export const fetchUserOrders = async () => {
  const userId = await getUserId(); // Grabs real AWS Cognito UUID!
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


// 6. PROCESS PAYMENT (With the missing loop closed!)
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
    
    // 💡 THE MISSING HANDSHAKE: Payment succeeded! Now tell DynamoDB to change PENDING_PAYMENT to PAID!
    console.log(`💳 Payment confirmed for ${orderId}! Handshaking with Order Service...`);
    await updateOrderStatus(orderId, "PAID");
    
    return data;
  } catch (error) {
    console.error("Payment error:", error.message);
    return { error: error.message };
  }
};

// 💡 7. SEARCH CATALOG (Upgraded with advanced filters & bug-proof URL builder!)
export const searchCatalog = async (filters = {}) => {
  try {
    const { query = "", category = "", minPrice = "", maxPrice = "", inStock = false, sortBy = "" } = filters;
    
    // Build clean URL query parameters automatically
    const params = new URLSearchParams();
    if (query.trim()) params.append("q", query.trim());
    if (category && category !== "ALL") params.append("category", category);
    if (minPrice !== "") params.append("min_price", minPrice);
    if (maxPrice !== "") params.append("max_price", maxPrice);
    if (inStock) params.append("in_stock", "true");
    if (sortBy) params.append("sort_by", sortBy);

    // 💡 NOTICE THE EXPLICIT '/v1/search?' WITH THE QUESTION MARK!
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


// 💡 7. UPDATE ORDER STATUS (Fixed: Removes duplicate /v1/orders!)
// ✅ KEEP EXACTLY ONE COPY OF THIS IN api.js (Delete the duplicate!):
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

// 💡 8. CREATE NEW PRODUCT (Fixed: Hits PRODUCT_API directly without /v1/products doubling!)
export const createProduct = async (productData) => {
  const userId = await getUserId();
  try {
    const payload = {
      sku: productData.sku || `SKU-${Date.now().toString().slice(-6)}`,
      name: productData.name,
      description: productData.description || "High-performance item engineered for reliability.",
      category: productData.category || "Electronics",
      brand: productData.brand || "IDP Originals",
      price: Number(productData.price),
      currency: "USD",
      images: productData.image_url ? [productData.image_url] : ["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"],
      attributes: {
        stock: Number(productData.stock || 10),
        specs: productData.description || "",
        created_by: "Admin Portal"
      }
    };

    // Since PRODUCT_API already ends in /v1/products, we call it directly!
    const response = await fetch(`${PRODUCT_API}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': userId
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      throw new Error(errData.detail || errData.error || `Failed to create product (HTTP ${response.status})`);
    }

    return await response.json();
  } catch (error) {
    console.error("Admin create product error:", error.message);
    return { error: error.message };
  }
};

// 💡 9. UPDATE EXISTING PRODUCT (Fixed: Removes duplicate /v1/products!)
export const updateProduct = async (productId, productData) => {
  const userId = await getUserId();
  try {
    const payload = {
      name: productData.name,
      description: productData.description,
      price: Number(productData.price),
      status: "ACTIVE"
    };

    // Since PRODUCT_API ends in /v1/products, we just append /${productId}
    const response = await fetch(`${PRODUCT_API}/${productId}`, {
      method: 'PUT',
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
    
    return await response.json();
  } catch (error) {
    console.error("Admin update product error:", error.message);
    return { error: error.message };
  }
};

// 💡 10. FETCH ALL SYSTEM ORDERS (Fixed: Removes duplicate /v1/orders!)
export const fetchAllSystemOrders = async () => {
  const userId = await getUserId();
  try {
    // Since ORDER_API ends in /v1/orders, we just append /orders to hit /v1/orders/orders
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