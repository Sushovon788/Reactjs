import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { Toaster } from 'react-hot-toast';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { store, persistor } from './store/store';
import CssBaseline from '@mui/material/CssBaseline';

// Components
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ForgotPassword from './components/Auth/ForgotPassword';
import ResetPassword from './components/Auth/ResetPassword';
import Dashboard from './components/Dashboard/Dashboard';
import VideoPlayer from './components/Video/VideoPlayer';
import VideoUpload from './components/Video/VideoUpload';
import AdminPanel from './components/Admin/AdminPanel';
import PremiumPlans from './components/Payment/PremiumPlans';
import PrivateRoute from './components/Common/PrivateRoute';
import ChatBot from './components/ChatBot/ChatBot';
import NotificationCenter from './components/Notifications/NotificationCenter';
import Loader from './components/Common/Loader';
import Home from './Home/Home';
import Footer from './Footer/Footer';
import Privacy from './Privacy/Privacy';
import TermandCondition from './TermandCondition/TermandCondition';

const theme = createTheme({
  palette: {
    primary: {
      main: '#6C63FF',
      light: '#9A94FF',
      dark: '#4A43B8'
    },
    secondary: {
      main: '#FF6584',
      light: '#FF8FA3',
      dark: '#C9184A'
    },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff'
    },
    success: {
      main: '#4CAF50'
    },
    error: {
      main: '#F44336'
    }
  },
  typography: {
    fontFamily: '"Poppins", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontWeight: 700
    },
    h2: {
      fontWeight: 600
    },
    h3: {
      fontWeight: 600
    },
    h4: {
      fontWeight: 600
    },
    h5: {
      fontWeight: 500
    },
    h6: {
      fontWeight: 500
    }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 500
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12
        }
      }
    }
  }
});

function App() {
  useEffect(() => {
    // Initialize socket connection
    const initSocket = async () => {
      const { default: socketService } = await import('./services/socketService');
      const token = localStorage.getItem('token');
      if (token) {
        socketService.connect(token);
      }
    };
    initSocket();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={<Loader />} persistor={persistor}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <Router>
            <div className="App"> 
              <Routes>
                <Route path='/' element={<Home/>}/>  
                <Route path="/login" element={<Login />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms-and-condition" element={<TermandCondition />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />
                
                <Route
                  path="/dashboard/*"
                  element={
                    <PrivateRoute>
                      <Dashboard />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/video/:id"
                  element={
                    <PrivateRoute>
                      <VideoPlayer />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/upload"
                  element={
                    <PrivateRoute>
                      <VideoUpload />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/premium"
                  element={
                    <PrivateRoute>
                      <PremiumPlans />
                    </PrivateRoute>
                  }
                />
                
                <Route
                  path="/admin/*"
                  element={
                    <PrivateRoute adminOnly={true}>
                      <AdminPanel />
                    </PrivateRoute>
                  }
                />
                
                <Route path="/" element={<Navigate to="/dashboard" />} />
              </Routes>
              
              <ChatBot />
              {/* <NotificationCenter /> */}
              <Footer/>
              <Toaster 
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#4CAF50',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    duration: 4000,
                    iconTheme: {
                      primary: '#F44336',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </div>
          </Router>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );
}

export default App;