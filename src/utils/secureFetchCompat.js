import { configureSecureFetch } from './secureFetch';

/** Legacy hook used by AuthContext — maps to configureSecureFetch. */
export function setAuthTokenGetter(getter) {
  configureSecureFetch({ getToken: getter });
}
