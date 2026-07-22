/** @deprecated Use secureFetch — backward-compatible re-exports. */
export {
  ApiError,
  configureSecureFetch,
  secureFetch as apiRequest,
  secureApi as api,
} from './secureFetch';

export { setAuthTokenGetter } from './secureFetchCompat';

import secureApi from './secureFetch';
export default secureApi;
