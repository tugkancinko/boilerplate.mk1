import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { PublicClientApplication, EventType, AuthenticationResult } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { App } from './App';
import { AuthGuard } from './shared/auth/AuthGuard';
import { msalConfig } from './shared/auth/msalConfig';
import { attachAuthInterceptor } from './shared/api/client';
import { theme } from './shared/theme';

const msalInstance = new PublicClientApplication(msalConfig);

// Login sonrası dönen hesabı aktif hesap olarak işaretle.
msalInstance.addEventCallback((event) => {
  if (event.eventType === EventType.LOGIN_SUCCESS && event.payload) {
    const account = (event.payload as AuthenticationResult).account;
    msalInstance.setActiveAccount(account);
  }
});

attachAuthInterceptor(msalInstance);

void msalInstance.initialize().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <MsalProvider instance={msalInstance}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <BrowserRouter>
            <AuthGuard>
              <App />
            </AuthGuard>
          </BrowserRouter>
        </ThemeProvider>
      </MsalProvider>
    </React.StrictMode>,
  );
});
