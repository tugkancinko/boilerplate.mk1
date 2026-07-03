import { ReactNode, useEffect } from 'react';
import { InteractionStatus, InteractionRequiredAuthError } from '@azure/msal-browser';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { apiScopes } from './msalConfig';

/**
 * Oturum yoksa kullanıcıyı otomatik olarak Entra ID login sayfasına yönlendirir.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const isAuthenticated = useIsAuthenticated();
  const { instance, inProgress } = useMsal();

  useEffect(() => {
    if (!isAuthenticated && inProgress === InteractionStatus.None) {
      instance.loginRedirect({ scopes: apiScopes }).catch((e) => {
        if (!(e instanceof InteractionRequiredAuthError)) console.error(e);
      });
    }
  }, [isAuthenticated, inProgress, instance]);

  if (!isAuthenticated) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography color="text.secondary">Oturum açılıyor...</Typography>
      </Box>
    );
  }

  return <>{children}</>;
}
