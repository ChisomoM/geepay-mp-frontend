import secureApi from '../crud';
import { getRoute, withQuery } from '../end_points';

export const OwnerService = {
  listStores: () => secureApi.get(getRoute('LIST_OWNER_STORES')),
  createStore: (payload: unknown) => secureApi.post(getRoute('CREATE_OWNER_STORE'), payload),
  getStore: (storeId: string) => secureApi.get(getRoute('GET_OWNER_STORE', { storeId })),
  updateStore: (storeId: string, payload: unknown) =>
    secureApi.patch(getRoute('UPDATE_OWNER_STORE', { storeId }), payload),
  uploadStoreImage: (storeId: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return secureApi.upload(getRoute('UPLOAD_OWNER_STORE_IMAGE', { storeId }), fd);
  },
  listProducts: (storeId: string) => secureApi.get(getRoute('LIST_OWNER_PRODUCTS', { storeId })),
  getProduct: (storeId: string, productId: string) =>
    secureApi.get(getRoute('GET_OWNER_PRODUCT', { storeId, productId })),
  createProduct: (storeId: string, payload: unknown) =>
    secureApi.post(getRoute('CREATE_OWNER_PRODUCT', { storeId }), payload),
  updateProduct: (storeId: string, productId: string, payload: unknown) =>
    secureApi.patch(getRoute('UPDATE_OWNER_PRODUCT', { storeId, productId }), payload),
  deleteProduct: (storeId: string, productId: string) =>
    secureApi.delete(getRoute('DELETE_OWNER_PRODUCT', { storeId, productId })),
  listOrders: (storeId: string, status?: string) =>
    secureApi.get(withQuery(getRoute('LIST_OWNER_ORDERS', { storeId }), { status })),
  getOrder: (storeId: string, orderId: string) =>
    secureApi.get(getRoute('GET_OWNER_ORDER', { storeId, orderId })),
  updateOrderStatus: (storeId: string, orderId: string, payload: unknown) =>
    secureApi.patch(getRoute('UPDATE_OWNER_ORDER_STATUS', { storeId, orderId }), payload),
  listActivityLogs: (storeId: string, params: Record<string, string> = {}) =>
    secureApi.get(withQuery(getRoute('LIST_OWNER_ACTIVITY_LOGS', { storeId }), params)),
};

export default OwnerService;
