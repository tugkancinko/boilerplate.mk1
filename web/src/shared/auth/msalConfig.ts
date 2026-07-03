import { Configuration, LogLevel } from '@azure/msal-browser';

export const apiScopes = [import.meta.env.VITE_ENTRA_API_SCOPE];

/**
 * Kiosk/makine kullanımına uygun olması için redirect flow tercih edildi
 * (popup engelleyicilerden etkilenmez).
 */
export const msalConfig: Configuration = {
  auth: {
    clientId: import.meta.env.VITE_ENTRA_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${import.meta.env.VITE_ENTRA_TENANT_ID}`,
    redirectUri: '/',
    postLogoutRedirectUri: '/',
  },
  cache: {
    cacheLocation: 'sessionStorage',
  },
  system: {
    loggerOptions: {
      logLevel: LogLevel.Warning,
      loggerCallback: (_level, message, containsPii) => {
        if (!containsPii) console.warn(message);
      },
    },
  },
};
