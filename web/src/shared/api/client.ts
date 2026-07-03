import axios from 'axios';
import { IPublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';
import { apiScopes } from '../auth/msalConfig';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

/**
 * Her isteğe MSAL'dan sessizce alınan access token'ı ekler.
 * Token süresi dolmuşsa kullanıcıyı yeniden login'e yönlendirir.
 */
export function attachAuthInterceptor(msalInstance: IPublicClientApplication) {
  apiClient.interceptors.request.use(async (config) => {
    const account = msalInstance.getActiveAccount() ?? msalInstance.getAllAccounts()[0];
    if (!account) return config;

    try {
      const result = await msalInstance.acquireTokenSilent({ scopes: apiScopes, account });
      config.headers.Authorization = `Bearer ${result.accessToken}`;
    } catch (error) {
      if (error instanceof InteractionRequiredAuthError) {
        await msalInstance.acquireTokenRedirect({ scopes: apiScopes, account });
      }
      throw error;
    }

    return config;
  });
}
