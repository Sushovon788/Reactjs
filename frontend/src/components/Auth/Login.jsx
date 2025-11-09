import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Checkbox,
  FormControlLabel,
  InputAdornment,
  IconButton,
  Avatar,
  Divider,
  Alert,
  Collapse,
  LinearProgress,
  Chip,
  Tooltip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  School,
  Google,
  GitHub,
  LinkedIn,
  Facebook,
  ArrowForward,
  Security,
  Fingerprint,
  QrCode2,
  Key,
  Warning,
  Close,
  Person,
  History
} from '@mui/icons-material';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Auth.css';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [showTwoFactor, setShowTwoFactor] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockTimer, setBlockTimer] = useState(0);
  const [recentLogins, setRecentLogins] = useState([]);
  const [sessionWarning, setSessionWarning] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [showSavedAccounts, setShowSavedAccounts] = useState(false);
  const [verificationAlert, setVerificationAlert] = useState(null);
  
  // Get redirect URL from location state
  const from = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    // Check for saved accounts
    const saved = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
    setSavedAccounts(saved);
    
    // Check for recent logins
    const recent = JSON.parse(localStorage.getItem('recentLogins') || '[]');
    setRecentLogins(recent);
    
    // Auto-fill if remember me was checked
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
      setFormData(prev => ({ ...prev, email: rememberedEmail, rememberMe: true }));
    }
    
    // Check for verification message
    const urlParams = new URLSearchParams(location.search);
    if (urlParams.get('verified') === 'true') {
      setVerificationAlert({
        type: 'success',
        message: 'Email verified successfully! You can now login.'
      });
    } else if (urlParams.get('expired') === 'true') {
      setVerificationAlert({
        type: 'error',
        message: 'Your session has expired. Please login again.'
      });
    }
    
    // Check if user is blocked
    const blockExpiry = localStorage.getItem('loginBlockExpiry');
    if (blockExpiry && new Date(blockExpiry) > new Date()) {
      setIsBlocked(true);
      const remaining = Math.ceil((new Date(blockExpiry) - new Date()) / 1000);
      setBlockTimer(remaining);
    }
  }, [location]);

  useEffect(() => {
    // Countdown timer for blocked state
    if (blockTimer > 0) {
      const timer = setTimeout(() => setBlockTimer(blockTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else if (isBlocked && blockTimer === 0) {
      setIsBlocked(false);
      localStorage.removeItem('loginBlockExpiry');
      setLoginAttempts(0);
    }
  }, [blockTimer, isBlocked]);

  useEffect(() => {
    // Detect caps lock
    const handleKeyPress = (e) => {
      if (e.getModifierState) {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }
    };
    
    document.addEventListener('keydown', handleKeyPress);
    document.addEventListener('keyup', handleKeyPress);
    
    return () => {
      document.removeEventListener('keydown', handleKeyPress);
      document.removeEventListener('keyup', handleKeyPress);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rememberMe' ? checked : value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isBlocked) {
      toast.error(`Too many failed attempts. Please wait ${blockTimer} seconds.`);
      return;
    }
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setErrors({});
    
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/login`,
        formData
      );
      
      if (response.data.success) {
        // Check if 2FA is required
        if (response.data.requiresTwoFactor) {
          setShowTwoFactor(true);
          toast.info('Please enter your 2FA code');
          return;
        }
        
        // Save login data
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        console.log('test1',response.data);
        
        // Handle remember me 
        if (formData.rememberMe) {
          localStorage.setItem('rememberedEmail', formData.email);
          
          // Save to saved accounts
          const savedAccounts = JSON.parse(localStorage.getItem('savedAccounts') || '[]');
          const accountExists = savedAccounts.find(acc => acc.email === formData.email);
          console.log('test2',formData,savedAccounts,accountExists)
          if (!accountExists) {
            savedAccounts.push({
              email: formData.email,
              name: user.name,
              avatar: user.avatar,
              lastLogin: new Date().toISOString()
            }); 

            localStorage.setItem('savedAccounts', JSON.stringify(savedAccounts));
          }
        } else {
          localStorage.removeItem('rememberedEmail');
        }
        
        // Update recent logins
        const recentLogins = JSON.parse(localStorage.getItem('recentLogins') || '[]');
        recentLogins.unshift({
          email: formData.email,
          name: user.name,
          timestamp: new Date().toISOString(),
          device: navigator.userAgent
        });
        localStorage.setItem('recentLogins', JSON.stringify(recentLogins.slice(0, 5)));
        
        // Reset login attempts
        setLoginAttempts(0);
        
        // Dispatch login action to Redux
        // dispatch({
        //   type: 'auth/login',
        //   payload: { token, user }
        // });
        
        toast.success(`Welcome back, ${user.name}!`);
        
        // Navigate based on user role
        if (user.role === 'admin') { 
          navigate('/admin');
        } else { 
          navigate(from, { replace: true }); 
        }
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
      
      // Handle specific error cases
      if (error.response?.status === 401) {
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        
        // Block after 5 failed attempts
        if (newAttempts >= 5) {
          const blockExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
          localStorage.setItem('loginBlockExpiry', blockExpiry.toISOString());
          setIsBlocked(true);
          setBlockTimer(300); // 5 minutes in seconds
          toast.error('Too many failed attempts. Account temporarily blocked.');
        } else {
          toast.error(`Invalid credentials. ${5 - newAttempts} attempts remaining.`);
        }
      } else if (error.response?.status === 403) {
        if (error.response.data.reason === 'email_not_verified') {
          setErrors({ email: 'Please verify your email before logging in' });
          toast.error('Email not verified. Check your inbox for verification link.');
        } else if (error.response.data.reason === 'account_blocked') {
          setErrors({ email: 'Your account has been blocked. Contact support.' });
          toast.error('Account blocked. Please contact support.');
        }
      } else {
        toast.error(errorMessage);
      }
      
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handle2FASubmit = async () => {
    if (!twoFactorCode || twoFactorCode.length !== 6) {
      toast.error('Please enter a valid 6-digit code');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/verify-2fa`,
        {
          email: formData.email,
          code: twoFactorCode
        }
      );
      
      if (response.data.success) {
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        
        dispatch({
          type: 'auth/login',
          payload: { token, user }
        });
        
        toast.success('Login successful!');
        navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
      }
    } catch (error) {
      toast.error('Invalid 2FA code. Please try again.');
      setTwoFactorCode('');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider) => {
    try {
      setLoading(true);
      window.location.href = `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/${provider}`;
    } catch (error) {
      toast.error(`Failed to login with ${provider}`);
      setLoading(false);
    }
  };

  const handleQuickLogin = (account) => {
    setFormData({
      email: account.email,
      password: '',
      rememberMe: true
    });
    setShowSavedAccounts(false);
  };

  const removeSavedAccount = (email) => {
    const updated = savedAccounts.filter(acc => acc.email !== email);
    setSavedAccounts(updated);
    localStorage.setItem('savedAccounts', JSON.stringify(updated));
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="auth-container login-container">
      <div className="animated-background">
        <div className="gradient-sphere sphere-1"></div>
        <div className="gradient-sphere sphere-2"></div>
        <div className="gradient-sphere sphere-3"></div>
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>
      
      <Container maxWidth="sm">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper elevation={24} className="auth-paper login-paper">
            <Box className="auth-header">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                <Avatar className="auth-avatar">
                  <School />
                </Avatar>
              </motion.div>
              <Typography variant="h4" className="auth-title">
                Welcome to StudyBuzz
              </Typography>
              <Typography variant="subtitle1" className="auth-subtitle">
                Login to continue your learning journey
              </Typography>
            </Box>

            {/* Verification Alert */}
            <AnimatePresence>
              {verificationAlert && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Alert 
                    severity={verificationAlert.type}
                    onClose={() => setVerificationAlert(null)}
                    className="verification-alert"
                  >
                    {verificationAlert.message}
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Session Warning */}
            <Collapse in={sessionWarning}>
              <Alert 
                severity="warning"
                icon={<Warning />}
                onClose={() => setSessionWarning(false)}
                className="session-warning"
              >
                Your previous session has expired. Please login again.
              </Alert>
            </Collapse>

            {/* Saved Accounts */}
            {savedAccounts.length > 0 && !showTwoFactor && (
              <Box className="saved-accounts-section">
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setShowSavedAccounts(!showSavedAccounts)}
                  startIcon={<Person />}
                  className="saved-accounts-toggle"
                >
                  Saved Accounts ({savedAccounts.length})
                </Button>
                
                <Collapse in={showSavedAccounts}>
                  <List className="saved-accounts-list">
                    {savedAccounts.map((account) => (
                      <ListItem
                        key={account.email}
                        button
                        onClick={() => handleQuickLogin(account)}
                        className="saved-account-item"
                      >
                        <ListItemIcon>
                          <Avatar src={account.avatar} sx={{ width: 32, height: 32 }}>
                            {account.name?.charAt(0)}
                          </Avatar>
                        </ListItemIcon>
                        <ListItemText
                          primary={account.name}
                          secondary={account.email}
                        />
                        <IconButton
                          edge="end"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSavedAccount(account.email);
                          }}
                        >
                          <Close />
                        </IconButton>
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              </Box>
            )}

            {/* Main Login Form */}
            {!showTwoFactor ? (
              <form onSubmit={handleSubmit} className="auth-form">
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  error={!!errors.email}
                  helperText={errors.email}
                  disabled={isBlocked}
                  className="auth-input"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color={errors.email ? 'error' : 'primary'} />
                      </InputAdornment>
                    ),
                  }}
                  autoComplete="email"
                  autoFocus
                />

                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  error={!!errors.password}
                  helperText={
                    errors.password || 
                    (capsLockOn && 'Caps Lock is on')
                  }
                  disabled={isBlocked}
                  className="auth-input"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color={errors.password ? 'error' : 'primary'} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                          tabIndex={-1}
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  autoComplete="current-password"
                />

                <Box className="auth-options">
                  <FormControlLabel
                    control={
                      <Checkbox
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                        color="primary"
                      />
                    }
                    label="Remember me"
                  />
                  <Link to="/forgot-password" className="auth-link">
                    Forgot Password?
                  </Link>
                </Box>

                {/* Login Attempts Warning */}
                {loginAttempts > 0 && loginAttempts < 5 && (
                  <Alert severity="warning" className="attempts-warning">
                    {5 - loginAttempts} login attempts remaining
                  </Alert>
                )}

                {/* Blocked Timer */}
                {isBlocked && (
                  <Alert severity="error" className="blocked-alert">
                    <Typography variant="body2">
                      Account temporarily blocked
                    </Typography>
                    <Typography variant="h6" className="block-timer">
                      {formatTime(blockTimer)}
                    </Typography>
                  </Alert>
                )}

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  className="auth-submit-btn"
                  disabled={loading || isBlocked}
                  endIcon={!loading && <ArrowForward />}
                >
                  {loading ? (
                    <>
                      <LinearProgress className="button-progress" />
                      Logging in...
                    </>
                  ) : (
                    'Login'
                  )}
                </Button>

                {errors.submit && (
                  <Alert severity="error" className="submit-error">
                    {errors.submit}
                  </Alert>
                )}
              </form>
            ) : (
              // 2FA Form
              <Box className="two-factor-form">
                <Box className="two-factor-header">
                  <Security fontSize="large" color="primary" />
                  <Typography variant="h6">
                    Two-Factor Authentication
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Enter the 6-digit code from your authenticator app
                  </Typography>
                </Box>
                
                <TextField
                  fullWidth
                  label="Verification Code"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="000000"
                  inputProps={{
                    maxLength: 6,
                    style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' }
                  }}
                  className="two-factor-input"
                />
                
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handle2FASubmit}
                  disabled={loading || twoFactorCode.length !== 6}
                  className="auth-submit-btn"
                >
                  {loading ? 'Verifying...' : 'Verify & Login'}
                </Button>
                
                <Button
                  fullWidth
                  variant="text"
                  onClick={() => {
                    setShowTwoFactor(false);
                    setTwoFactorCode('');
                  }}
                  className="back-button"
                >
                  Back to Login
                </Button>
              </Box>
            )}

            <Divider className="auth-divider">
              <Typography variant="body2" color="textSecondary">
                OR CONTINUE WITH
              </Typography>
            </Divider>

            {/* Social Login Options */}
            <Box className="social-auth">
              <Tooltip title="Login with Google" placement="top">
                <IconButton
                  className="social-btn google"
                  onClick={() => handleSocialLogin('google')}
                  disabled={loading || isBlocked}
                >
                  <Google />
                </IconButton>
              </Tooltip>
              <Tooltip title="Login with GitHub" placement="top">
                <IconButton
                  className="social-btn github"
                  onClick={() => handleSocialLogin('github')}
                  disabled={loading || isBlocked}
                >
                  <GitHub />
                </IconButton>
              </Tooltip>
              <Tooltip title="Login with LinkedIn" placement="top">
                <IconButton
                  className="social-btn linkedin"
                  onClick={() => handleSocialLogin('linkedin')}
                  disabled={loading || isBlocked}
                >
                  <LinkedIn />
                </IconButton>
              </Tooltip>
              <Tooltip title="Login with Facebook" placement="top">
                <IconButton
                  className="social-btn facebook"
                  onClick={() => handleSocialLogin('facebook')}
                  disabled={loading || isBlocked}
                >
                  <Facebook />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Additional Options */}
            <Box className="additional-options">
              <Button
                variant="text"
                startIcon={<Fingerprint />}
                className="biometric-login"
                onClick={() => toast.info('Biometric login coming soon!')}
              >
                Use Biometric
              </Button>
              <Button
                variant="text"
                startIcon={<QrCode2 />}
                className="qr-login"
                onClick={() => toast.info('QR code login coming soon!')}
              >
                Scan QR Code
              </Button>
            </Box>

            {/* Footer */}
            <Box className="auth-footer">
              <Typography variant="body2">
                Don't have an account?{' '}
                <Link to="/register" className="auth-link">
                  Sign up for free
                </Link>
              </Typography>
              
              {recentLogins.length > 0 && (
                <Button
                  variant="text"
                  size="small"
                  startIcon={<History />}
                  onClick={() => navigate('/login-history')}
                  className="history-link"
                >
                  Login History
                </Button>
              )}
            </Box>

            {/* Security Info */}
            <Box className="security-info">
              <Chip
                icon={<Security />}
                label="Secured with SSL"
                size="small"
                variant="outlined"
                className="security-chip"
              />
              <Chip
                icon={<Key />}
                label="End-to-end encrypted"
                size="small"
                variant="outlined"
                className="security-chip"
              />
            </Box>
          </Paper>
        </motion.div>
      </Container>

      {/* Loading Overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner">
            <School className="spinner-icon" />
            <Typography>Authenticating...</Typography>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;