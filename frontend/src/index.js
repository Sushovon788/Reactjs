import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store/store';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { Toaster } from 'react-hot-toast';

// Custom theme for StudyBuzz
const theme = createTheme({
  palette: {
    primary: {
      main: '#6C63FF', // A vibrant purple
      light: '#8c8aff',
      dark: '#4a44b1',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#FF6584', // A bright pink for accents
      light: '#ff839c',
      dark: '#b2465c',
      contrastText: '#ffffff',
    },
    background: {
      default: '#F5F7FA', // A light, clean background
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A202C', // Dark grey for primary text
      secondary: '#4A5568', // Lighter grey for secondary text
    },
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 800 },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
  },
  shape: {
    borderRadius: 12, // More rounded corners
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          borderRadius: 8,
          boxShadow: 'none',
          transition: 'all 0.3s ease',
        },
        containedPrimary: {
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(108, 99, 255, 0.3)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

// Create the root for rendering
const root = ReactDOM.createRoot(document.getElementById('root'));

// Render the application
root.render(
  <React.StrictMode>
    {/* Provide the Redux store to the entire app */}
    <Provider store={store}>
      {/* PersistGate delays rendering until the persisted state is retrieved */}
      <PersistGate loading={null} persistor={persistor}>
        {/* Provide the Material-UI theme */}
        <ThemeProvider theme={theme}>
          {/* CssBaseline provides a consistent baseline of styles */}
          <CssBaseline />
          
          {/* Main App Component */}
          <App />
          
          {/* Global toast notification container */}
          <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={8}
            toastOptions={{
              // Default options
              className: '',
              duration: 5000,
              style: {
                background: '#FFFFFF',
                color: '#1A202C',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              },
              
              // Success options
              success: {
                duration: 3000,
                theme: {
                  primary: '#4CAF50',
                  secondary: '#FFFFFF',
                },
                iconTheme: {
                  primary: '#4CAF50',
                  secondary: '#FFFFFF',
                },
              },
              
              // Error options
              error: {
                duration: 5000,
                theme: {
                  primary: '#F44336',
                  secondary: '#FFFFFF',
                },
                iconTheme: {
                  primary: '#F44336',
                  secondary: '#FFFFFF',
                },
              },
            }}
          />
        </ThemeProvider>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals(console.log);