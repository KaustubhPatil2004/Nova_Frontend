import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#9c27b0',
    },
    background: {
      default: '#f4f6f8',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});


// Option 1: Modern Dark Purple & Teal Theme
const modernTheme = createTheme({
  palette: {
    primary: {
      main: '#6366f1', // Indigo
      dark: '#4338ca',
      light: '#8b5cf6',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#06b6d4', // Cyan
      dark: '#0891b2',
      light: '#22d3ee',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    text: {
      primary: '#1e293b',
      secondary: '#64748b',
    },
    grey: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
    },
  },
});

// Option 2: Warm Orange & Deep Blue Theme
const warmTheme = createTheme({
  palette: {
    primary: {
      main: '#f97316', // Orange
      dark: '#ea580c',
      light: '#fb923c',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#1e40af', // Blue
      dark: '#1e3a8a',
      light: '#3b82f6',
      contrastText: '#ffffff',
    },
    background: {
      default: '#fefefe',
      paper: '#ffffff',
    },
    text: {
      primary: '#1f2937',
      secondary: '#6b7280',
    },
  },
});

// Option 3: Modern Green & Dark Theme
const greenTheme = createTheme({
  palette: {
    primary: {
      main: '#10b981', // Emerald
      dark: '#047857',
      light: '#34d399',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8b5cf6', // Purple
      dark: '#7c3aed',
      light: '#a78bfa',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f9fafb',
      paper: '#ffffff',
    },
    text: {
      primary: '#111827',
      secondary: '#4b5563',
    },
  },
});

const elegantTheme = createTheme({
  palette: {
    primary: {
      main: '#1a1a2e', // Deep Navy
      dark: '#16213e',
      light: '#2d3561',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#f6d55c', // Elegant Gold
      dark: '#f4c430',
      light: '#f9e79f',
      contrastText: '#1a1a2e',
    },
    background: {
      default: '#f7f9fc',
      paper: '#ffffff',
    },
    text: {
      primary: '#2c3e50',
      secondary: '#5d6d7e',
    },
    grey: {
      50: '#f8f9fa',
      100: '#e9ecef',
      200: '#dee2e6',
      300: '#ced4da',
      400: '#adb5bd',
      500: '#6c757d',
    },
  },
  shadows: [
    'none',
    '0px 2px 4px rgba(26, 26, 46, 0.08)',
    '0px 4px 8px rgba(26, 26, 46, 0.12)',
    '0px 8px 16px rgba(26, 26, 46, 0.16)',
    // ... other shadow levels
  ] as any,
});

// Option 2: Modern Gradient Purple Theme (Trendy)
const gradientTheme = createTheme({
  palette: {
    primary: {
      main: '#667eea', // Soft Purple
      dark: '#5a67d8',
      light: '#7c3aed',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#764ba2', // Deep Purple
      dark: '#667eea',
      light: '#a855f7',
      contrastText: '#ffffff',
    },
    background: {
      default: '#fafbff',
      paper: '#ffffff',
    },
    text: {
      primary: '#1a202c',
      secondary: '#4a5568',
    },
    grey: {
      50: '#fafbff',
      100: '#f7fafc',
      200: '#edf2f7',
      300: '#e2e8f0',
      400: '#cbd5e0',
      500: '#a0aec0',
    },
  },
});

// Option 3: Sophisticated Teal & Charcoal Theme (Professional)
const sophisticatedTheme = createTheme({
  palette: {
    primary: {
      main: '#0d9488', // Rich Teal
      dark: '#0f766e',
      light: '#14b8a6',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#374151', // Charcoal Grey
      dark: '#1f2937',
      light: '#6b7280',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f9fafb',
      paper: '#ffffff',
    },
    text: {
      primary: '#111827',
      secondary: '#6b7280',
    },
    grey: {
      50: '#f9fafb',
      100: '#f3f4f6',
      200: '#e5e7eb',
      300: '#d1d5db',
      400: '#9ca3af',
      500: '#6b7280',
    },
  },
});

// Option 4: Luxury Dark Theme (Premium Feel)
const luxuryTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#c084fc', // Vibrant Purple
      dark: '#a855f7',
      light: '#d8b4fe',
      contrastText: '#000000',
    },
    secondary: {
      main: '#fbbf24', // Amber Gold
      dark: '#f59e0b',
      light: '#fcd34d',
      contrastText: '#000000',
    },
    background: {
      default: '#0f172a', // Dark Slate
      paper: '#1e293b',
    },
    text: {
      primary: '#f1f5f9',
      secondary: '#cbd5e1',
    },
    grey: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    },
  },
});

// Option 5: Fresh Modern Theme (Clean & Vibrant)
const freshTheme = createTheme({
  palette: {
    primary: {
      main: '#3b82f6', // Bright Blue
      dark: '#1d4ed8',
      light: '#60a5fa',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#06d6a0', // Fresh Green
      dark: '#059669',
      light: '#34d399',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
    text: {
      primary: '#0f172a',
      secondary: '#475569',
    },
    grey: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
    },
  },
});

// Ink Wash Theme - Sophisticated and Modern
const inkWashTheme = createTheme({
  palette: {
    primary: {
      main: '#6D8196', // Muted Blue-Grey
      dark: '#5a6b7a',
      light: '#8a9aaa',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#4A4A4A', // Charcoal Grey
      dark: '#3a3a3a',
      light: '#6a6a6a',
      contrastText: '#ffffff',
    },
    background: {
      default: '#FFFFE3', // Cream White
      paper: '#ffffff',
    },
    text: {
      primary: '#4A4A4A', // Charcoal for main text
      secondary: '#6D8196', // Muted blue-grey for secondary text
    },
    grey: {
      50: '#FFFFE3',
      100: '#f8f8f0',
      200: '#CBCBCB', // Light grey from palette
      300: '#b5b5b5',
      400: '#9a9a9a',
      500: '#808080',
      600: '#6D8196', // Primary color
      700: '#5a6b7a',
      800: '#4A4A4A', // Secondary color
      900: '#3a3a3a',
    },
    divider: '#CBCBCB',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 600,
      color: '#4A4A4A',
    },
    h2: {
      fontWeight: 600,
      color: '#4A4A4A',
    },
    h3: {
      fontWeight: 600,
      color: '#4A4A4A',
    },
    h4: {
      fontWeight: 600,
      color: '#4A4A4A',
    },
    h5: {
      fontWeight: 600,
      color: '#4A4A4A',
    },
    h6: {
      fontWeight: 600,
      color: '#4A4A4A',
    },
    body1: {
      color: '#4A4A4A',
    },
    body2: {
      color: '#6D8196',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          fontWeight: 500,
        },
        contained: {
          background: 'linear-gradient(135deg, #6D8196 0%, #5a6b7a 100%)',
          boxShadow: '0 4px 12px rgba(109, 129, 150, 0.3)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5a6b7a 0%, #4a5966 100%)',
            boxShadow: '0 6px 16px rgba(109, 129, 150, 0.4)',
          },
        },
        outlined: {
          borderColor: '#6D8196',
          color: '#6D8196',
          '&:hover': {
            borderColor: '#5a6b7a',
            backgroundColor: 'rgba(109, 129, 150, 0.04)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 8px rgba(109, 129, 150, 0.12)',
        },
        elevation1: {
          boxShadow: '0 2px 4px rgba(109, 129, 150, 0.08)',
        },
        elevation4: {
          boxShadow: '0 4px 12px rgba(109, 129, 150, 0.15)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#6D8196',
          boxShadow: '0 2px 8px rgba(109, 129, 150, 0.2)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          borderRight: '1px solid #CBCBCB',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 8px',
          '&:hover': {
            backgroundColor: 'rgba(109, 129, 150, 0.08)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(109, 129, 150, 0.12)',
            '&:hover': {
              backgroundColor: 'rgba(109, 129, 150, 0.16)',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          backgroundColor: '#CBCBCB',
          color: '#4A4A4A',
        },
        colorPrimary: {
          backgroundColor: '#6D8196',
          color: '#ffffff',
        },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
});

// Alternative Ink Wash Dark Theme
const inkWashDarkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#8a9aaa', // Lighter version for dark mode
      dark: '#6D8196',
      light: '#a4b4c4',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#CBCBCB', // Light grey as secondary in dark mode
      dark: '#b5b5b5',
      light: '#e0e0e0',
      contrastText: '#4A4A4A',
    },
    background: {
      default: '#2a2a2a', // Dark version of charcoal
      paper: '#3a3a3a',
    },
    text: {
      primary: '#FFFFE3', // Cream as primary text
      secondary: '#CBCBCB', // Light grey as secondary text
    },
    grey: {
      50: '#FFFFE3',
      100: '#f0f0f0',
      200: '#CBCBCB',
      300: '#b5b5b5',
      400: '#9a9a9a',
      500: '#808080',
      600: '#6a6a6a',
      700: '#5a5a5a',
      800: '#4A4A4A',
      900: '#2a2a2a',
    },
    divider: '#5a5a5a',
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#3a3a3a',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#4A4A4A',
        },
      },
    },
  },
});

const cherryBlossomTheme = createTheme({
  palette: {
    primary: {
      main: '#FFB7C5', // Soft Pink
      dark: '#ff9db0',
      light: '#ffc8d4',
      contrastText: '#2d3748',
    },
    secondary: {
      main: '#D5F3D8', // Mint Green
      dark: '#b8e6bd',
      light: '#e8f8ea',
      contrastText: '#2d3748',
    },
    background: {
      default: '#FFFFFF', // Pure White
      paper: '#fefefe',
    },
    text: {
      primary: '#2d3748', // Charcoal
      secondary: '#718096', // Grey
    },
    success: {
      main: '#D5F3D8',
      dark: '#b8e6bd',
      light: '#e8f8ea',
    },
    error: {
      main: '#fc8181',
      dark: '#f56565',
      light: '#fed7d7',
    },
    warning: {
      main: '#fbd38d',
      dark: '#f6ad55',
      light: '#feebc8',
    },
    info: {
      main: '#81e6d9',
      dark: '#4fd1c7',
      light: '#c6f7e9',
    },
    grey: {
      50: '#FFFFFF',
      100: '#F2C7C7', // Blush Pink
      200: '#f7fafc',
      300: '#e2e8f0',
      400: '#cbd5e0',
      500: '#a0aec0',
      600: '#718096',
      700: '#4a5568',
      800: '#2d3748',
      900: '#1a202c',
    },
    divider: '#F2C7C7',
  },
  typography: {
    fontFamily: '"Inter", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
      color: '#2d3748',
      letterSpacing: '-0.025em',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
      color: '#2d3748',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.5rem',
      color: '#2d3748',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem',
      color: '#2d3748',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.125rem',
      color: '#2d3748',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      color: '#2d3748',
    },
    body1: {
      fontSize: '1rem',
      color: '#4a5568',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      color: '#718096',
      lineHeight: 1.5,
    },
    button: {
      fontWeight: 500,
      fontSize: '0.875rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 24px',
          boxShadow: 'none',
          transition: 'all 0.2s ease-in-out',
        },
        contained: {
          background: 'linear-gradient(135deg, #FFB7C5 0%, #ff9db0 100%)',
          color: '#2d3748',
          '&:hover': {
            background: 'linear-gradient(135deg, #ff9db0 0%, #ff8fa5 100%)',
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 25px rgba(255, 183, 197, 0.4)',
          },
        },
        outlined: {
          borderColor: '#FFB7C5',
          color: '#FFB7C5',
          borderWidth: 2,
          '&:hover': {
            borderColor: '#ff9db0',
            backgroundColor: 'rgba(255, 183, 197, 0.08)',
            transform: 'translateY(-1px)',
          },
        },
        text: {
          color: '#FFB7C5',
          '&:hover': {
            backgroundColor: 'rgba(255, 183, 197, 0.08)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          borderRadius: 16,
          border: '1px solid rgba(242, 199, 199, 0.3)',
          transition: 'all 0.3s ease-in-out',
        },
        elevation1: {
          boxShadow: '0 4px 6px rgba(255, 183, 197, 0.07), 0 1px 3px rgba(0, 0, 0, 0.06)',
        },
        elevation4: {
          boxShadow: '0 10px 15px rgba(255, 183, 197, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
        },
        elevation8: {
          boxShadow: '0 25px 50px rgba(255, 183, 197, 0.15), 0 10px 20px rgba(0, 0, 0, 0.04)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: '1px solid rgba(242, 199, 199, 0.2)',
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 40px rgba(255, 183, 197, 0.15), 0 8px 16px rgba(0, 0, 0, 0.06)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          color: '#2d3748',
          boxShadow: '0 1px 3px rgba(242, 199, 199, 0.12), 0 1px 2px rgba(0, 0, 0, 0.08)',
          borderBottom: '1px solid #F2C7C7',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#ffffff',
          borderRight: '1px solid #F2C7C7',
          boxShadow: '4px 0 8px rgba(255, 183, 197, 0.08)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '4px 12px',
          padding: '12px 16px',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: 'rgba(255, 183, 197, 0.08)',
            transform: 'translateX(4px)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(255, 183, 197, 0.12)',
            borderLeft: '4px solid #FFB7C5',
            '&:hover': {
              backgroundColor: 'rgba(255, 183, 197, 0.16)',
            },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          color: '#FFB7C5',
          minWidth: 40,
        },
      },
    },
    MuiListItemText: {
      styleOverrides: {
        primary: {
          fontWeight: 500,
          color: '#2d3748',
        },
        secondary: {
          color: '#718096',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          fontWeight: 500,
        },
        colorPrimary: {
          backgroundColor: '#FFB7C5',
          color: '#2d3748',
        },
        colorSecondary: {
          backgroundColor: '#D5F3D8',
          color: '#2d3748',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            '& fieldset': {
              borderColor: '#F2C7C7',
            },
            '&:hover fieldset': {
              borderColor: '#FFB7C5',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#FFB7C5',
            },
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          color: '#718096',
          '&.Mui-selected': {
            color: '#FFB7C5',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#FFB7C5',
        },
      },
    },
  },
});

// Alternative Coral Sunset Theme
const coralSunsetTheme = createTheme({
  palette: {
    primary: {
      main: '#ff7675', // Coral Red
      dark: '#e17055',
      light: '#fd79a8',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#00b894', // Ocean Green
      dark: '#00a085',
      light: '#55efc4',
      contrastText: '#ffffff',
    },
    background: {
      default: '#ffeaa7', // Warm Yellow
      paper: '#ffffff',
    },
    text: {
      primary: '#2d3436',
      secondary: '#636e72',
    },
  },
});

// Lavender Fields Theme
const lavenderTheme = createTheme({
  palette: {
    primary: {
      main: '#a29bfe', // Lavender
      dark: '#6c5ce7',
      light: '#e17055',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#fd79a8', // Rose Pink
      dark: '#e84393',
      light: '#fdcb6e',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f8f9fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#2d3436',
      secondary: '#636e72',
    },
  },
});

const lavenderDarkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#c7c1ff', // Lighter Lavender for dark mode
      dark: '#a29bfe',
      light: '#e0dcff',
      contrastText: '#1a1625',
    },
    secondary: {
      main: '#ff9ff3', // Lighter Rose Pink for dark mode
      dark: '#fd79a8',
      light: '#ffb3f7',
      contrastText: '#1a1625',
    },
    background: {
      default: '#1a1625', // Deep Purple Dark
      paper: '#252138', // Slightly lighter purple
    },
    // Remove the invalid 'surface' property - use 'background.paper' instead
    text: {
      primary: '#f8f9ff', // Light lavender white
      secondary: '#c7c1ff', // Soft lavender for secondary text
    },
    grey: {
      50: '#f8f9ff',
      100: '#e0dcff',
      200: '#c7c1ff',
      300: '#a29bfe',
      400: '#8a7eff',
      500: '#7269ef',
      600: '#5a4fcf',
      700: '#4338ca',
      800: '#2d2a3f',
      900: '#1a1625',
    },
    divider: '#3d3a4f',
    success: {
      main: '#00d4aa',
      dark: '#00b894',
      light: '#55efc4',
    },
    error: {
      main: '#ff7675',
      dark: '#e17055',
      light: '#fab1a0',
    },
    warning: {
      main: '#fdcb6e',
      dark: '#f39c12',
      light: '#f8e6a0',
    },
    info: {
      main: '#74b9ff',
      dark: '#0984e3',
      light: '#a7ccff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
      color: '#f8f9ff',
      letterSpacing: '-0.025em',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
      color: '#f8f9ff',
    },
    h3: {
      fontWeight: 600,
      fontSize: '1.5rem',
      color: '#f8f9ff',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem',
      color: '#f8f9ff',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.125rem',
      color: '#f8f9ff',
    },
    h6: {
      fontWeight: 600,
      fontSize: '1rem',
      color: '#f8f9ff',
    },
    body1: {
      fontSize: '1rem',
      color: '#c7c1ff',
      lineHeight: 1.6,
    },
    body2: {
      fontSize: '0.875rem',
      color: '#a29bfe',
      lineHeight: 1.5,
    },
    button: {
      fontWeight: 500,
      fontSize: '0.875rem',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: 'linear-gradient(135deg, #1a1625 0%, #252138 100%)',
          minHeight: '100vh',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          padding: '10px 24px',
          boxShadow: 'none',
          transition: 'all 0.3s ease-in-out',
        },
        contained: {
          background: 'linear-gradient(135deg, #c7c1ff 0%, #a29bfe 100%)',
          color: '#1a1625',
          '&:hover': {
            background: 'linear-gradient(135deg, #e0dcff 0%, #c7c1ff 100%)',
            transform: 'translateY(-2px)',
            boxShadow: '0 8px 25px rgba(199, 193, 255, 0.4)',
          },
        },
        outlined: {
          borderColor: '#c7c1ff',
          color: '#c7c1ff',
          borderWidth: 2,
          '&:hover': {
            borderColor: '#e0dcff',
            backgroundColor: 'rgba(199, 193, 255, 0.08)',
            transform: 'translateY(-1px)',
          },
        },
        text: {
          color: '#c7c1ff',
          '&:hover': {
            backgroundColor: 'rgba(199, 193, 255, 0.08)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: '#252138',
          borderRadius: 16,
          border: '1px solid rgba(199, 193, 255, 0.12)',
          transition: 'all 0.3s ease-in-out',
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 4px 6px rgba(26, 22, 37, 0.4), 0 1px 3px rgba(199, 193, 255, 0.08)',
        },
        elevation4: {
          boxShadow: '0 10px 15px rgba(26, 22, 37, 0.6), 0 4px 6px rgba(199, 193, 255, 0.12)',
        },
        elevation8: {
          boxShadow: '0 25px 50px rgba(26, 22, 37, 0.8), 0 10px 20px rgba(199, 193, 255, 0.15)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#2d2a3f', // Use this for elevated surfaces instead of the invalid 'surface' property
          borderRadius: 16,
          border: '1px solid rgba(199, 193, 255, 0.15)',
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 20px 40px rgba(26, 22, 37, 0.6), 0 8px 16px rgba(199, 193, 255, 0.2)',
            borderColor: 'rgba(199, 193, 255, 0.25)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#252138',
          color: '#f8f9ff',
          boxShadow: '0 2px 8px rgba(26, 22, 37, 0.6)',
          borderBottom: '1px solid rgba(199, 193, 255, 0.12)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#252138',
          borderRight: '1px solid rgba(199, 193, 255, 0.12)',
          boxShadow: '4px 0 12px rgba(26, 22, 37, 0.4)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '4px 12px',
          padding: '12px 16px',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            backgroundColor: 'rgba(199, 193, 255, 0.08)',
            transform: 'translateX(4px)',
          },
          '&.Mui-selected': {
            backgroundColor: 'rgba(199, 193, 255, 0.15)',
            borderLeft: '4px solid #c7c1ff',
            '&:hover': {
              backgroundColor: 'rgba(199, 193, 255, 0.2)',
            },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          color: '#c7c1ff',
          minWidth: 40,
        },
      },
    },
    MuiListItemText: {
      styleOverrides: {
        primary: {
          fontWeight: 500,
          color: '#f8f9ff',
        },
        secondary: {
          color: '#a29bfe',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          fontWeight: 500,
        },
        colorPrimary: {
          backgroundColor: '#c7c1ff',
          color: '#1a1625',
        },
        colorSecondary: {
          backgroundColor: '#ff9ff3',
          color: '#1a1625',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            backgroundColor: 'rgba(199, 193, 255, 0.04)',
            '& fieldset': {
              borderColor: 'rgba(199, 193, 255, 0.2)',
            },
            '&:hover fieldset': {
              borderColor: '#c7c1ff',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#c7c1ff',
            },
          },
          '& .MuiInputLabel-root': {
            color: '#a29bfe',
            '&.Mui-focused': {
              color: '#c7c1ff',
            },
          },
          '& .MuiOutlinedInput-input': {
            color: '#f8f9ff',
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          color: '#a29bfe',
          '&.Mui-selected': {
            color: '#c7c1ff',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          backgroundColor: '#c7c1ff',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: '#c7c1ff',
          '&:hover': {
            backgroundColor: 'rgba(199, 193, 255, 0.08)',
          },
        },
      },
    },
  },
});


export { elegantTheme, gradientTheme, sophisticatedTheme, luxuryTheme, freshTheme, inkWashTheme, inkWashDarkTheme, cherryBlossomTheme, coralSunsetTheme, lavenderTheme, lavenderDarkTheme };


export { modernTheme, warmTheme, greenTheme };

export default theme;
