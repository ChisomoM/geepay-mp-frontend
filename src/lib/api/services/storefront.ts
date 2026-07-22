import secureApi from '../crud';
import { getRoute } from '../end_points';
import {
  isUuid,
  normalizeProductList,
  normalizeStore,
  normalizeStoreList,
  findStoreBySlug,
} from '../../normalizeApi';

export const StorefrontService = {
  listStoreTypes: () => secureApi.get(getRoute('LIST_STORE_TYPES'), { auth: false }),

  listStores: async () => {
    const data = await secureApi.get(getRoute('LIST_STORES'), { auth: false });
    return normalizeStoreList(data);
  },

  getStore: async (storeId: string) => {
    const data = await secureApi.get(getRoute('GET_STORE', { storeId }), { auth: false });
    return normalizeStore(data) ?? data;
  },

  getStoreBySlug: async (slug: string) => {
    const list = await StorefrontService.listStores();
    const match = findStoreBySlug(list, slug) ?? list.find((s: any) => s.id === slug);
    if (match) return match;
    if (isUuid(slug)) return StorefrontService.getStore(slug);
    throw new Error(`Store "${slug}" not found`);
  },

  listProducts: async (storeId: string) => {
    const data = await secureApi.get(getRoute('LIST_STORE_PRODUCTS', { storeId }), { auth: false });
    return normalizeProductList(data);
  },

  getProduct: (storeId: string, productId: string) =>
    secureApi.get(getRoute('GET_STORE_PRODUCT', { storeId, productId }), { auth: false }),

  createOrder: (storeId: string, payload: unknown, auth = false) =>
    secureApi.post(getRoute('CREATE_STORE_ORDER', { storeId }), payload, { auth }),

  checkout: (storeId: string, payload: unknown, auth = false) =>
    secureApi.post(getRoute('CHECKOUT', { storeId }), payload, { auth }),

  getPaymentQr: (storeId: string, orderId: string) =>
    secureApi.get(getRoute('GET_PAYMENT_QR', { storeId, orderId }), { auth: false }),

  getOrder: (storeId: string, orderId: string) =>
    secureApi.get(getRoute('GET_STORE_ORDER', { storeId, orderId }), { auth: false }),

  updateOrderStatus: (storeId: string, orderId: string, payload: unknown) =>
    secureApi.patch(getRoute('UPDATE_STORE_ORDER_STATUS', { storeId, orderId }), payload),
};

export default StorefrontService;
