import { createTheme } from '@mui/material/styles';

/**
 * Makine/panel kullanımı için dokunmatik dostu tema:
 * büyük dokunma hedefleri, yüksek kontrast, okunaklı tipografi.
 */
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1565c0' },
    secondary: { main: '#e65100' },
    background: { default: '#f4f6f8' },
  },
  typography: {
    fontSize: 15,
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { size: 'large' },
      styleOverrides: {
        root: { minHeight: 48 },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'medium' },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { padding: 12 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { minHeight: 52 },
      },
    },
  },
});
