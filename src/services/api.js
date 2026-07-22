import secureApi from '../utils/secureFetch';
import {
  isUuid,
  normalizeProductList,
  normalizeStore,
  normalizeStoreList,
  normalizeOrderList,
  normalizeMembershipList,
  findStoreBySlug,
} from '../utils/normalizeApi';

export const authApi = {
  login: (email, password) =>
    secureApi.post('/auth/login', { email, password }, { auth: false }),

  register: (payload) =>
    secureApi.post('/auth/register', payload, { auth: false }),

  registerCustomer: (formData) =>
    secureApi.upload('/auth/register/customer', formData, { auth: false }),

  registerMerchant: (formData) =>
    secureApi.upload('/auth/register/merchant', formData, { auth: false }),

  refresh: () => secureApi.post('/auth/refresh', {}, { auth: true }),

  me: () => secureApi.get('/auth/me'),
};

export const merchantApi = {
  listMemberships: () => secureApi.get('/merchants/memberships'),
  onboardBusiness: (formData) => secureApi.upload('/merchants/onboard', formData),
};

export const adminApi = {
  createPlatformAdmin: (payload) => secureApi.post('/admin/admins', payload),
  createStore: (payload) => secureApi.post('/admin/stores', payload),
  listStores: () => secureApi.get('/admin/stores'),
  registerMerchant: (formData) => secureApi.upload('/admin/merchants', formData),
  listMerchants: () => secureApi.get('/admin/merchants'),
  getMerchantKyc: (merchantId) => secureApi.get(`/admin/merchants/${merchantId}/kyc`),
  approveKyc: (merchantId, payload) =>
    secureApi.patch(`/admin/merchants/${merchantId}/kyc/approve`, payload),
  rejectKyc: (merchantId, payload) =>
    secureApi.patch(`/admin/merchants/${merchantId}/kyc/reject`, payload),
  listAuditLogs: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return secureApi.get(`/admin/audit-logs${qs ? `?${qs}` : ''}`);
  },
  /** @deprecated legacy store-owner endpoints */
  onboardOwner: (payload) => secureApi.post('/admin/store-owners', payload),
  listOwners: () => secureApi.get('/admin/store-owners'),
  updateOwner: (ownerId, payload) => secureApi.patch(`/admin/store-owners/${ownerId}`, payload),
};

export const ownerApi = {
  listStores: () => secureApi.get('/owner/stores'),
  createStore: (payload) => secureApi.post('/owner/stores', payload),
  getStore: (storeId) => secureApi.get(`/owner/stores/${storeId}`),
  updateStore: (storeId, payload) => secureApi.patch(`/owner/stores/${storeId}`, payload),
  uploadStoreImage: (storeId, file) => {
    const fd = new FormData();
    fd.append('image', file);
    return secureApi.upload(`/owner/stores/${storeId}/image`, fd);
  },
  listProducts: (storeId) => secureApi.get(`/owner/stores/${storeId}/products`),
  getProduct: (storeId, productId) => secureApi.get(`/owner/stores/${storeId}/products/${productId}`),
  createProduct: (storeId, payload) => secureApi.post(`/owner/stores/${storeId}/products`, payload),
  updateProduct: (storeId, productId, payload) =>
    secureApi.patch(`/owner/stores/${storeId}/products/${productId}`, payload),
  deleteProduct: (storeId, productId) =>
    secureApi.delete(`/owner/stores/${storeId}/products/${productId}`),
  listOrders: (storeId, status) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : '';
    return secureApi.get(`/owner/stores/${storeId}/orders${qs}`);
  },
  getOrder: (storeId, orderId) => secureApi.get(`/owner/stores/${storeId}/orders/${orderId}`),
  updateOrderStatus: (storeId, orderId, payload) =>
    secureApi.patch(`/owner/stores/${storeId}/orders/${orderId}/status`, payload),
  listActivityLogs: (storeId, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return secureApi.get(`/owner/stores/${storeId}/activity${qs ? `?${qs}` : ''}`);
  },
};

export const customerApi = {
  getPurchaseHistory: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return secureApi.get(`/customers/me/history${qs ? `?${qs}` : ''}`);
  },
  getOrder: (orderId) => secureApi.get(`/customers/me/orders/${orderId}`),
  listOrderTransactions: (orderId) =>
    secureApi.get(`/customers/me/orders/${orderId}/transactions`),
  recordPayment: (orderId, payload) =>
    secureApi.post(`/customers/me/orders/${orderId}/payments`, payload),
  getTransaction: (transactionId) =>
    secureApi.get(`/customers/me/transactions/${transactionId}`),
};

export const storefrontApi = {
  listStoreTypes: () => secureApi.get('/stores/types', { auth: false }),

  listStores: async () => {
    const data = await secureApi.get('/stores', { auth: false });
    return normalizeStoreList(data);
  },

  getStore: async (storeId) => {
    const data = await secureApi.get(`/stores/${storeId}`, { auth: false });
    return normalizeStore(data) ?? data;
  },

  getStoreBySlug: async (slug) => {
    const list = await storefrontApi.listStores();
    const match = findStoreBySlug(list, slug) ?? list.find((s) => s.id === slug);
    if (match) return match;
    if (isUuid(slug)) return storefrontApi.getStore(slug);
    throw new Error(`Store "${slug}" not found`);
  },

  listProducts: async (storeId) => {
    const data = await secureApi.get(`/stores/${storeId}/products`, { auth: false });
    return normalizeProductList(data);
  },

  getProduct: (storeId, productId) =>
    secureApi.get(`/stores/${storeId}/products/${productId}`, { auth: false }),

  createOrder: (storeId, payload, auth = false) =>
    secureApi.post(`/stores/${storeId}/orders`, payload, { auth }),

  checkout: (storeId, payload, auth = false) =>
    secureApi.post(`/stores/${storeId}/checkout`, payload, { auth }),

  getPaymentQr: (storeId, orderId) =>
    secureApi.get(`/stores/${storeId}/orders/${orderId}/payment-qr`, { auth: false }),

  getOrder: (storeId, orderId) =>
    secureApi.get(`/stores/${storeId}/orders/${orderId}`, { auth: false }),

  updateOrderStatus: (storeId, orderId, payload) =>
    secureApi.patch(`/stores/${storeId}/orders/${orderId}/status`, payload),
};

export function normalizeOrdersResponse(data) {
  return normalizeOrderList(data);
}

export function normalizeMembershipsResponse(data) {
  return normalizeMembershipList(data);
}
