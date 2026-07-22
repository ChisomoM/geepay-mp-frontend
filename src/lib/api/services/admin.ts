import secureApi from '../crud';
import { getRoute, withQuery } from '../end_points';

export const AdminService = {
  createPlatformAdmin: (payload: unknown) => secureApi.post(getRoute('CREATE_PLATFORM_ADMIN'), payload),
  createStore: (payload: unknown) => secureApi.post(getRoute('ADMIN_CREATE_STORE'), payload),
  listStores: () => secureApi.get(getRoute('ADMIN_LIST_STORES')),
  registerMerchant: (formData: FormData) => secureApi.upload(getRoute('ADMIN_REGISTER_MERCHANT'), formData),
  listMerchants: () => secureApi.get(getRoute('LIST_MERCHANTS')),
  getMerchantKyc: (merchantId: string) => secureApi.get(getRoute('GET_MERCHANT_KYC', { merchantId })),
  approveKyc: (merchantId: string, payload: unknown) =>
    secureApi.patch(getRoute('APPROVE_KYC', { merchantId }), payload),
  rejectKyc: (merchantId: string, payload: unknown) =>
    secureApi.patch(getRoute('REJECT_KYC', { merchantId }), payload),
  listAuditLogs: (params: Record<string, string> = {}) =>
    secureApi.get(withQuery(getRoute('LIST_AUDIT_LOGS'), params)),

  /** @deprecated legacy store-owner endpoints */
  onboardOwner: (payload: unknown) => secureApi.post(getRoute('ONBOARD_OWNER'), payload),
  /** @deprecated legacy store-owner endpoints */
  listOwners: () => secureApi.get(getRoute('LIST_OWNERS')),
  /** @deprecated legacy store-owner endpoints */
  updateOwner: (ownerId: string, payload: unknown) =>
    secureApi.patch(getRoute('UPDATE_OWNER', { ownerId }), payload),
};

export default AdminService;
