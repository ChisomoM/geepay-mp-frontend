import secureApi from '../crud';
import { getRoute, withQuery } from '../end_points';
import {
  menuCategoryCollection,
  assignProductCategory as assignMockProductCategory,
  getProductCategoryMap as getMockProductCategoryMap,
} from '@/lib/mockData/menuCategories.mock';
import { modifierGroupCollection, listModifierGroupsForProduct } from '@/lib/mockData/modifierGroups.mock';
import { tableCollection } from '@/lib/mockData/tables.mock';
import type { MenuCategory } from '@/types/menuCategory';
import type { ModifierGroup } from '@/types/modifier';
import type { Table } from '@/types/table';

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

  // TODO(backend): swap for secureApi.get(getRoute('LIST_OWNER_MENU_CATEGORIES', {storeId})) once geepay-nfs ships this.
  listMenuCategories: (storeId: string): Promise<MenuCategory[]> => menuCategoryCollection.list(storeId),
  createMenuCategory: (storeId: string, payload: Partial<MenuCategory>) =>
    menuCategoryCollection.create(storeId, payload),
  updateMenuCategory: (storeId: string, categoryId: string, payload: Partial<MenuCategory>) =>
    menuCategoryCollection.update(storeId, categoryId, payload),
  deleteMenuCategory: (storeId: string, categoryId: string) => menuCategoryCollection.remove(storeId, categoryId),
  assignProductCategory: (storeId: string, productId: string, categoryId: string) =>
    assignMockProductCategory(storeId, productId, categoryId),
  getProductCategoryMap: (storeId: string) => getMockProductCategoryMap(storeId),

  // TODO(backend): swap for secureApi.get(getRoute('LIST_OWNER_MODIFIER_GROUPS', {storeId})) once geepay-nfs ships this.
  listModifierGroups: (storeId: string, productId: string, productName = ''): Promise<ModifierGroup[]> =>
    listModifierGroupsForProduct(storeId, productId, productName),
  createModifierGroup: (storeId: string, payload: Partial<ModifierGroup>) =>
    modifierGroupCollection.create(storeId, payload),
  updateModifierGroup: (storeId: string, groupId: string, payload: Partial<ModifierGroup>) =>
    modifierGroupCollection.update(storeId, groupId, payload),
  deleteModifierGroup: (storeId: string, groupId: string) => modifierGroupCollection.remove(storeId, groupId),

  // TODO(backend): swap for secureApi.get(getRoute('LIST_OWNER_TABLES', {storeId})) once geepay-nfs ships this.
  listTables: (storeId: string): Promise<Table[]> => tableCollection.list(storeId),
  createTable: (storeId: string, payload: Partial<Table>) => tableCollection.create(storeId, payload),
  updateTable: (storeId: string, tableId: string, payload: Partial<Table>) =>
    tableCollection.update(storeId, tableId, payload),
  deleteTable: (storeId: string, tableId: string) => tableCollection.remove(storeId, tableId),
};

export default OwnerService;
