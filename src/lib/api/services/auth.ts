import secureApi from '../crud';
import { getRoute } from '../end_points';

export const AuthService = {
  login: (email: string, password: string) =>
    secureApi.post(getRoute('LOGIN'), { email, password }, { auth: false }),

  register: (payload: unknown) => secureApi.post(getRoute('REGISTER'), payload, { auth: false }),

  registerCustomer: (formData: FormData) =>
    secureApi.upload(getRoute('REGISTER_CUSTOMER'), formData, { auth: false }),

  registerMerchant: (formData: FormData) =>
    secureApi.upload(getRoute('REGISTER_MERCHANT'), formData, { auth: false }),

  refresh: () => secureApi.post(getRoute('REFRESH_TOKEN'), {}, { auth: true }),

  me: () => secureApi.get(getRoute('AUTH_ME')),
};

export default AuthService;
