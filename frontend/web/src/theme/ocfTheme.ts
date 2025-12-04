import { createTheme } from '@mui/material/styles';

// OCF Brand Colors
const ocfColors = {
  // Primary colors from OCF website
  primary: '#d95931', // Orange/Coral
  primaryDark: '#c04420',
  primaryLight: '#e86d47',

  // Background colors
  background: 'rgb(247, 248, 239)', // Cream/pale yellow
  backgroundPaper: '#ffffff',
  backgroundDark: '#f0f1e6',

  // Text colors
  textPrimary: '#222222',
  textSecondary: '#666666',
  textLight: '#999999',

  // Accent colors
  success: '#4caf50',
  warning: '#ff9800',
  error: '#f44336',
  info: '#2196f3',

  // Additional brand colors
  wood: '#8b4513',
  forest: '#228b22',
  sky: '#87ceeb',
  earth: '#964b00',
};

const ocfTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: ocfColors.primary,
      dark: ocfColors.primaryDark,
      light: ocfColors.primaryLight,
      contrastText: '#ffffff',
    },
    secondary: {
      main: ocfColors.forest,
      light: '#4db14d',
      dark: '#1a6b1a',
      contrastText: '#ffffff',
    },
    background: {
      default: ocfColors.background,
      paper: ocfColors.backgroundPaper,
    },
    text: {
      primary: ocfColors.textPrimary,
      secondary: ocfColors.textSecondary,
    },
    success: {
      main: ocfColors.success,
    },
    warning: {
      main: ocfColors.warning,
    },
    error: {
      main: ocfColors.error,
    },
    info: {
      main: ocfColors.info,
    },
  },
  typography: {
    fontFamily: '"Roboto Slab", "Archivo", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontFamily: '"Roboto Slab", serif',
      fontWeight: 700,
      fontSize: '3rem',
      color: ocfColors.textPrimary,
    },
    h2: {
      fontFamily: '"Roboto Slab", serif',
      fontWeight: 700,
      fontSize: '2.5rem',
      color: ocfColors.textPrimary,
    },
    h3: {
      fontFamily: '"Roboto Slab", serif',
      fontWeight: 600,
      fontSize: '2rem',
      color: ocfColors.textPrimary,
    },
    h4: {
      fontFamily: '"Roboto Slab", serif',
      fontWeight: 600,
      fontSize: '1.75rem',
      color: ocfColors.textPrimary,
    },
    h5: {
      fontFamily: '"Roboto Slab", serif',
      fontWeight: 500,
      fontSize: '1.5rem',
      color: ocfColors.textPrimary,
    },
    h6: {
      fontFamily: '"Roboto Slab", serif',
      fontWeight: 500,
      fontSize: '1.25rem',
      color: ocfColors.textPrimary,
    },
    subtitle1: {
      fontFamily: '"Archivo", sans-serif',
      fontSize: '1.1rem',
      fontWeight: 500,
    },
    subtitle2: {
      fontFamily: '"Archivo", sans-serif',
      fontSize: '0.95rem',
      fontWeight: 500,
    },
    body1: {
      fontFamily: '"Poppins", sans-serif',
      fontSize: '1rem',
      lineHeight: 1.7,
    },
    body2: {
      fontFamily: '"Poppins", sans-serif',
      fontSize: '0.875rem',
      lineHeight: 1.6,
    },
    button: {
      fontFamily: '"Archivo", sans-serif',
      fontWeight: 500,
      textTransform: 'none',
      fontSize: '0.95rem',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          padding: '10px 24px',
          fontSize: '0.95rem',
          fontWeight: 500,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 8px rgba(217, 89, 49, 0.3)',
          },
        },
        contained: {
          '&:hover': {
            transform: 'translateY(-1px)',
            transition: 'all 0.2s',
          },
        },
        outlined: {
          borderWidth: 2,
          '&:hover': {
            borderWidth: 2,
            backgroundColor: 'rgba(217, 89, 49, 0.05)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.08)',
          '&:hover': {
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.12)',
          },
          transition: 'box-shadow 0.3s ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        },
        elevation2: {
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        },
        elevation3: {
          boxShadow: '0 6px 16px rgba(0, 0, 0, 0.12)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: ocfColors.backgroundPaper,
          color: ocfColors.textPrimary,
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '&:hover fieldset': {
              borderColor: ocfColors.primary,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          fontFamily: '"Archivo", sans-serif',
          fontWeight: 500,
        },
        colorPrimary: {
          backgroundColor: ocfColors.primaryLight,
          color: '#ffffff',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontFamily: '"Archivo", sans-serif',
          fontWeight: 600,
          backgroundColor: ocfColors.backgroundDark,
          color: ocfColors.textPrimary,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontFamily: '"Archivo", sans-serif',
          fontWeight: 500,
          textTransform: 'none',
          fontSize: '0.95rem',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
  },
});

export default ocfTheme;
export { ocfColors };