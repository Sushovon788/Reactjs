import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  InputAdornment,
  Alert,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  IconButton,
  Avatar
} from '@mui/material';
import {
  Email,
  Lock,
  VpnKey,
  CheckCircle,
  ArrowBack,
  Visibility,
  VisibilityOff,
  Send,
  LockReset,
  Timer,
  MarkEmailRead
} from '@mui/icons-material';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Auth.css';

const steps = ['Enter Email', 'Verify Code', 'Reset Password'];

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { token } = useParams();
  
  const [activeStep, setActiveStep] = useState(token ? 2 : 0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  //const [emailSent, setEmailSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  
  const [formData, setFormData] = useState({
    email: '',
    code: '',
    password: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  React.useEffect(() => {
    // Calculate password strength
    if (formData.password) {
      let strength = 0;
      if (formData.password.length >= 8) strength += 25;
      if (/[a-z]/.test(formData.password) && /[A-Z]/.test(formData.password)) strength += 25;
      if (/[0-9]/.test(formData.password)) strength += 25;
      if (/[^a-zA-Z0-9]/.test(formData.password)) strength += 25;
      setPasswordStrength(strength);
    } else {
      setPasswordStrength(0);
    }
  }, [formData.password]);

  React.useEffect(() => {
    // Countdown timer for resend email
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleCodeChange = (index, value) => {
    if (value.length <= 1 && /^[0-9]*$/.test(value)) {
      const newCode = [...verificationCode];
      newCode[index] = value;
      setVerificationCode(newCode);
      
      // Auto-focus next input
      if (value && index < 5) {
        const nextInput = document.getElementById(`code-input-${index + 1}`);
        if (nextInput) nextInput.focus();
      }
      
      // Update formData with complete code
      const completeCode = newCode.join('');
      setFormData(prev => ({ ...prev, code: completeCode }));
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !verificationCode[index] && index > 0) {
      const prevInput = document.getElementById(`code-input-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 6);
    if (/^[0-9]+$/.test(pastedData)) {
      const newCode = pastedData.split('').concat(Array(6).fill('')).slice(0, 6);
      setVerificationCode(newCode);
      setFormData(prev => ({ ...prev, code: pastedData }));
    }
  };

  /*const validateEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      setErrors({ email: 'Email is required' });
      return false;
    }
    if (!emailRegex.test(formData.email)) {
      setErrors({ email: 'Please enter a valid email address' });
      return false;
    }
    return true;
  };*/

  const validateCode = () => {
    if (formData.code.length !== 6) {
      setErrors({ code: 'Please enter the complete 6-digit code' });
      return false;
    }
    return true;
  };

  const validatePassword = () => {
    const errors = {};
    
    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      errors.password = 'Password must contain uppercase, lowercase, and number';
    }
    
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    if (Object.keys(errors).length > 0) {
      setErrors(errors);
      return false;
    }
    
    return true;
  };

  const handleSendEmail = async () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) {
        setErrors({ email: 'Please enter a valid email' });
        return;
    }
    
    setLoading(true);
    setErrors({});
    
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/forgot-password`,
        { email: formData.email }
      );
      
      if (response.data.success) {
        // setEmailSent(true); // <-- THIS LINE IS REMOVED
        setActiveStep(1);
        setCountdown(60);
        toast.success('Verification code sent to your email!');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to send email. Please try again.';
      toast.error(errorMessage);
      setErrors({ email: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!validateCode()) return;
    
    setLoading(true);
    setErrors({});
    
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/verify-reset-code`,
        {
          email: formData.email,
          code: formData.code
        }
      );
      
      if (response.data.success) {
        setActiveStep(2);
        toast.success('Code verified! You can now reset your password.');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Invalid or expired code';
      toast.error(errorMessage);
      setErrors({ code: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!validatePassword()) return;
    
    setLoading(true);
    setErrors({});
    
    try {
      const endpoint = token 
        ? `/api/auth/reset-password/${token}`
        : '/api/auth/reset-password';
      
      const payload = token
        ? { password: formData.password }
        : {
            email: formData.email,
            code: formData.code,
            password: formData.password
          };
      
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${endpoint}`,
        payload
      );
      
      if (response.data.success) {
        toast.success('Password reset successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to reset password';
      toast.error(errorMessage);
      setErrors({ password: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0) return;
    
    setLoading(true);
    
    try {
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/resend-reset-code`,
        { email: formData.email }
      );
      
      if (response.data.success) {
        setCountdown(60);
        toast.success('New verification code sent!');
      }
    } catch (error) {
      toast.error('Failed to resend code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 25) return 'error';
    if (passwordStrength <= 50) return 'warning';
    if (passwordStrength <= 75) return 'info';
    return 'success';
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Box className="step-content">
              <Box className="step-icon">
                <MarkEmailRead fontSize="large" />
              </Box>
              
              <Typography variant="h6" gutterBottom className="step-title">
                Enter Your Email Address
              </Typography>
              
              <Typography variant="body2" color="textSecondary" gutterBottom>
                We'll send you a verification code to reset your password
              </Typography>
              
              <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={!!errors.email}
                helperText={errors.email}
                className="auth-input"
                inputMode={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email color="primary" />
                    </InputAdornment>
                  ),
                }}
              />
              
              <Button
                fullWidth
                variant="contained"
                onClick={handleSendEmail}
                disabled={loading || !formData.email}
                className="auth-submit-btn"
                startIcon={loading ? null : <Send />}
              >
                {loading ? 'Sending...' : 'Send Verification Code'}
              </Button>
            </Box>
          </motion.div>
        );

      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Box className="step-content">
              <Box className="step-icon">
                <VpnKey fontSize="large" />
              </Box>
              
              <Typography variant="h6" gutterBottom className="step-title">
                Enter Verification Code
              </Typography>
              
              <Typography variant="body2" color="textSecondary" gutterBottom>
                We've sent a 6-digit code to {formData.email}
              </Typography>
              
              <Box className="verification-code-container">
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <TextField
                    key={index}
                    id={`code-input-${index}`}
                    className="code-input"
                    variant="outlined"
                    inputMode={{
                      maxLength: 1,
                      style: { textAlign: 'center', fontSize: '1.5rem' }
                    }}
                    value={verificationCode[index]}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={index === 0 ? handlePaste : undefined}
                    error={!!errors.code}
                  />
                ))}
              </Box>
              
              {errors.code && (
                <Alert severity="error" className="error-alert">
                  {errors.code}
                </Alert>
              )}
              
              <Box className="resend-container">
                <Typography variant="body2" color="textSecondary">
                  Didn't receive the code?
                </Typography>
                <Button
                  variant="text"
                  onClick={handleResendCode}
                  disabled={countdown > 0 || loading}
                  className="resend-button"
                  startIcon={countdown > 0 ? <Timer /> : null}
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                </Button>
              </Box>
              
              <Button
                fullWidth
                variant="contained"
                onClick={handleVerifyCode}
                disabled={loading || formData.code.length !== 6}
                className="auth-submit-btn"
              >
                {loading ? 'Verifying...' : 'Verify Code'}
              </Button>
            </Box>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Box className="step-content">
              <Box className="step-icon">
                <LockReset fontSize="large" />
              </Box>
              
              <Typography variant="h6" gutterBottom className="step-title">
                Create New Password
              </Typography>
              
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Your new password must be different from previous passwords
              </Typography>
              
              <TextField
                fullWidth
                label="New Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                error={!!errors.password}
                helperText={errors.password}
                className="auth-input"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="primary" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              
              {formData.password && (
                <Box className="password-strength">
                  <LinearProgress
                    variant="determinate"
                    value={passwordStrength}
                    color={getPasswordStrengthColor()}
                    className="strength-bar"
                  />
                  <Typography variant="caption" color="textSecondary">
                    Password strength: {passwordStrength}%
                  </Typography>
                </Box>
              )}
              
              <TextField
                fullWidth
                label="Confirm New Password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                className="auth-input"
                inputMode={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="primary" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
              
              <Alert severity="info" className="password-requirements">
                <Typography variant="subtitle2" gutterBottom>
                  Password must contain:
                </Typography>
                <Box component="ul" sx={{ pl: 2, m: 0 }}>
                  <li>At least 6 characters</li>
                  <li>One uppercase letter</li>
                  <li>One lowercase letter</li>
                  <li>One number</li>
                </Box>
              </Alert>
              
              <Button
                fullWidth
                variant="contained"
                onClick={handleResetPassword}
                disabled={loading || !formData.password || !formData.confirmPassword}
                className="auth-submit-btn"
                startIcon={loading ? null : <CheckCircle />}
              >
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </Button>
            </Box>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="auth-container forgot-password-container">
      <div className="animated-background">
        <div className="gradient-sphere sphere-1"></div>
        <div className="gradient-sphere sphere-2"></div>
        <div className="gradient-sphere sphere-3"></div>
      </div>
      
      <Container maxWidth="sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Paper elevation={24} className="auth-paper forgot-password-paper">
            <Box className="auth-header">
              <Avatar className="auth-avatar">
                <LockReset />
              </Avatar>
              <Typography variant="h4" className="auth-title">
                Reset Password
              </Typography>
              <Typography variant="subtitle1" className="auth-subtitle">
                Don't worry! It happens. Please follow the steps to reset your password.
              </Typography>
            </Box>

            {!token && (
              <Stepper activeStep={activeStep} className="reset-stepper">
                {steps.map((label) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                  </Step>
                ))}
              </Stepper>
            )}

            <AnimatePresence mode="wait">
              {renderStepContent()}
            </AnimatePresence>

            {loading && (
              <LinearProgress className="loading-progress" />
            )}

            <Box className="auth-footer">
              <Button
                startIcon={<ArrowBack />}
                onClick={() => navigate('/login')}
                className="back-to-login"
              >
                Back to Login
              </Button>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </div>
  );
};

export default ForgotPassword;
