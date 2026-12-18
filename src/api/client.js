const TOKEN_KEY = "sabzi_auth_token_v1";

export function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage issues
  }
}

async function apiFetch(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(path, { ...options, headers });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getStorefront: () => apiFetch("/api/storefront"),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== "all") qs.set("category", params.category);
    if (params.search) qs.set("search", params.search);
    if (params.sort) qs.set("sort", params.sort);
    if (params.inStock) qs.set("inStock", "true");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiFetch(`/api/products${suffix}`);
  },
  getProduct: (id) => apiFetch(`/api/products/${encodeURIComponent(id)}`),

  register: (payload) =>
    apiFetch("/api/auth/register", { method: "POST", body: JSON.stringify(payload) }),
  login: (payload) =>
    apiFetch("/api/auth/login", { method: "POST", body: JSON.stringify(payload) }),
  me: () => apiFetch("/api/auth/me"),

  getMyOrders: () => apiFetch("/api/account/orders"),
  getMyNotifications: () => apiFetch("/api/account/notifications"),
  markNotificationsRead: () => apiFetch("/api/account/notifications/read", { method: "PATCH" }),
  addAddress: (payload) =>
    apiFetch("/api/account/addresses", { method: "POST", body: JSON.stringify(payload) }),
  setDefaultAddress: (id) =>
    apiFetch(`/api/account/addresses/${encodeURIComponent(id)}/default`, { method: "PATCH" }),
  deleteAddress: (id) =>
    apiFetch(`/api/account/addresses/${encodeURIComponent(id)}`, { method: "DELETE" }),

  placeOrder: (payload) =>
    apiFetch("/api/orders", { method: "POST", body: JSON.stringify(payload) }),
  trackOrder: (orderId) =>
    apiFetch(`/api/orders/track/${encodeURIComponent(orderId)}`),

  // Admin endpoints
  adminOverview: () => apiFetch("/api/admin/overview"),
  adminUploadImage: (file) => {
    const fd = new FormData();
    fd.append("image", file);
    return apiFetch("/api/admin/upload", { method: "POST", body: fd });
  },
  adminProducts: () => apiFetch("/api/admin/products"),
  adminCreateProduct: (payload) =>
    apiFetch("/api/admin/products", { method: "POST", body: JSON.stringify(payload) }),
  adminUpdateProduct: (id, payload) =>
    apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (id) =>
    apiFetch(`/api/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" }),

  adminCategories: () => apiFetch("/api/admin/categories"),
  adminCreateCategory: (payload) =>
    apiFetch("/api/admin/categories", { method: "POST", body: JSON.stringify(payload) }),
  adminUpdateCategory: (id, payload) =>
    apiFetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  adminDeleteCategory: (id) =>
    apiFetch(`/api/admin/categories/${encodeURIComponent(id)}`, { method: "DELETE" }),

  adminOrders: () => apiFetch("/api/admin/orders"),
  adminUpdateOrderStatus: (id, status) =>
    apiFetch(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  adminCustomers: () => apiFetch("/api/admin/customers"),
  adminDeliveryAreas: () => apiFetch("/api/admin/delivery"),
  adminCreateDeliveryArea: (payload) =>
    apiFetch("/api/admin/delivery", { method: "POST", body: JSON.stringify(payload) }),
  adminUpdateDeliveryArea: (id, payload) =>
    apiFetch(`/api/admin/delivery/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  adminDeleteDeliveryArea: (id) =>
    apiFetch(`/api/admin/delivery/${encodeURIComponent(id)}`, { method: "DELETE" }),

  adminSettings: () => apiFetch("/api/admin/settings"),
  adminUpdateSettings: (payload) =>
    apiFetch("/api/admin/settings", { method: "PUT", body: JSON.stringify(payload) }),
};
