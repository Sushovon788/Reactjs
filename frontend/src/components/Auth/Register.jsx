import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Grid,
  InputAdornment,
  IconButton,
  Avatar,
  MenuItem,
  Alert,
  Stepper,
  Step,
  StepLabel,
  FormControlLabel,
  Checkbox,
  LinearProgress,
  Divider,
  Tooltip
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Lock,
  Phone,
  School,
  MenuBook,
  CheckCircle,
  ArrowBack,
  ArrowForward,
  Google,
  GitHub,
  LinkedIn,
  PhotoCamera,
  Close
} from '@mui/icons-material';
import axios from 'axios';
import toast from 'react-hot-toast';
import './Auth.css';

const courses = [
  'Computer Science',
  'Information Technology',
  'Electronics',
  'Mechanical Engineering',
  'Civil Engineering',
  'Electrical Engineering',
  'Chemical Engineering',
  'Business Administration',
  'Medicine',
  'Law',
  'Arts',
  'Commerce',
  'Science',
  'Other'
];

const steps = ['Basic Information', 'Course Details', 'Security'];

const Register = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    course: '',
    mobileNumber: '',
    password: '',
    confirmPassword: ''
  });

  const [validation, setValidation] = useState({
    name: false,
    email: false,
    course: false,
    mobileNumber: false,
    password: false,
    confirmPassword: false
  });

  useEffect(() => {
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

  const validateField = (field, value) => {
    let isValid = false;
    let error = '';

    switch (field) {
      case 'name':
        if (!value || value.trim().length === 0) {
          error = 'Name is required';
        } else if (value.trim().length < 3) {
          error = 'Name must be at least 3 characters';
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          error = 'Name can only contain letters and spaces';
        } else {
          isValid = true;
        }
        break;

      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) {
          error = 'Email is required';
        } else if (!emailRegex.test(value)) {
          error = 'Please enter a valid email address';
        } else {
          isValid = true;
        }
        break;

      case 'mobileNumber':
        // Backend expects 10 digits starting with 6-9
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!value) {
          error = 'Mobile number is required';
        } else if (!phoneRegex.test(value)) {
          error = 'Enter a valid 10-digit number starting with 6-9';
        } else {
          isValid = true;
        }
        break;

      case 'password':
        if (!value) {
          error = 'Password is required';
        } else if (value.length < 6) {
          error = 'Password must be at least 6 characters';
        } else {
          isValid = true;
        }
        break;

      case 'confirmPassword':
        if (!value) {
          error = 'Please confirm your password';
        } else if (value !== formData.password) {
          error = 'Passwords do not match';
        } else {
          isValid = true;
        }
        break;

      case 'course':
        if (!value) {
          error = 'Please select a course';
        } else {
          isValid = true;
        }
        break;

      default:
        break;
    }

    setValidation(prev => ({ ...prev, [field]: isValid }));
    setErrors(prev => ({ ...prev, [field]: error }));
    return isValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Real-time validation
    validateField(name, value);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      // Validate file type
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        toast.error('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
        return;
      }
      
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setProfileImage(null);
    setImagePreview(null);
    // Reset file input
    const fileInput = document.getElementById('profile-image');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const validateStep = () => {
    let isValid = true;
    const fieldsToValidate = {
      0: ['name', 'email'],
      1: ['course', 'mobileNumber'],
      2: ['password', 'confirmPassword']
    };

    const currentFields = fieldsToValidate[activeStep];
    
    currentFields.forEach(field => {
      const fieldValue = formData[field];
      if (!validateField(field, fieldValue)) {
        isValid = false;
      }
    });

    if (activeStep === 2 && !agreedToTerms) {
      toast.error('Please agree to the terms and conditions');
      isValid = false;
    }

    return isValid;
  };

  const handleNext = () => {
    if (validateStep()) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateStep()) {
      return;
    }

    setLoading(true);

    try {
      // Create FormData object for file upload
      const submitData = new FormData();

      // Append required fields (matching backend validation)
      submitData.append('name', formData.name.trim());
      submitData.append('email', formData.email.trim());
      submitData.append('course', formData.course);
      submitData.append('mobileNumber', formData.mobileNumber);
      submitData.append('password', formData.password);

      // Append profile image if selected
      if (profileImage) {
        submitData.append('profileImage', profileImage);
      }

      // Make API request (axios automatically sets correct Content-Type for FormData)
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000'}/api/auth/register`,
        submitData
      );

      if (response.data.success) {
        toast.success(response.data.message || 'Registration successful!');
        
        // Clear form
        setFormData({
          name: '',
          email: '',
          course: '',
          mobileNumber: '',
          password: '',
          confirmPassword: ''
        });
        setProfileImage(null);
        setImagePreview(null);
        setAgreedToTerms(false);

        // Redirect to login after short delay
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // Handle validation errors
      if (error.response?.data?.errors) {
        const backendErrors = error.response.data.errors;
        backendErrors.forEach(err => {
          toast.error(err.msg);
        });
      } else {
        const errorMessage = error.response?.data?.message || 
                           'Registration failed. Please try again.';
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = async (provider) => {
    try {
      const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000';
      window.location.href = `${baseUrl}/api/auth/${provider}`;
    } catch (error) {
      toast.error(`Failed to sign up with ${provider}`);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 25) return 'error';
    if (passwordStrength <= 50) return 'warning';
    if (passwordStrength <= 75) return 'info';
    return 'success';
  };

  const getPasswordStrengthText = () => {
    if (passwordStrength <= 25) return 'Weak';
    if (passwordStrength <= 50) return 'Fair';
    if (passwordStrength <= 75) return 'Good';
    return 'Strong';
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12} className="text-center">
                <Box className="profile-image-upload" sx={{ position: 'relative', display: 'inline-block' }}>
                  <input
                    accept="image/*"
                    id="profile-image"
                    type="file"
                    hidden
                    onChange={handleImageUpload}
                  />
                  <label htmlFor="profile-image">
                    <Avatar
                      className="profile-avatar"
                      src={imagePreview}
                      sx={{ 
                        width: 100, 
                        height: 100, 
                        cursor: 'pointer',
                        margin: '0 auto',
                        '&:hover': {
                          opacity: 0.8
                        }
                      }}
                    >
                      {!imagePreview && <PhotoCamera />}
                    </Avatar>
                  </label>
                  {imagePreview && (
                    <IconButton
                      className="remove-image-btn"
                      onClick={removeImage}
                      sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        backgroundColor: 'error.main',
                        color: 'white',
                        '&:hover': {
                          backgroundColor: 'error.dark'
                        }
                      }}
                      size="small"
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  )}
                  <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                    Upload Profile Picture (Optional)
                  </Typography>
                </Box>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  error={!!errors.name}
                  helperText={errors.name}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color={validation.name ? 'success' : 'action'} />
                      </InputAdornment>
                    ),
                    endAdornment: validation.name && (
                      <InputAdornment position="end">
                        <CheckCircle color="success" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12}>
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
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color={validation.email ? 'success' : 'action'} />
                      </InputAdornment>
                    ),
                    endAdornment: validation.email && (
                      <InputAdornment position="end">
                        <CheckCircle color="success" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </motion.div>
        );

      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  select
                  label="Course"
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  required
                  error={!!errors.course}
                  helperText={errors.course || 'Select your course'}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MenuBook color={validation.course ? 'success' : 'action'} />
                      </InputAdornment>
                    ),
                  }}
                >
                  {courses.map((course) => (
                    <MenuItem key={course} value={course}>
                      {course}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Mobile Number"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  required
                  error={!!errors.mobileNumber}
                  helperText={errors.mobileNumber || 'Enter 10-digit mobile number (starting with 6-9)'}
                  inputProps={{
                    maxLength: 10,
                    inputMode: 'numeric',
                    pattern: '[0-9]*'
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Phone color={validation.mobileNumber ? 'success' : 'action'} />
                      </InputAdornment>
                    ),
                    endAdornment: validation.mobileNumber && (
                      <InputAdornment position="end">
                        <CheckCircle color="success" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
            </Grid>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  required
                  error={!!errors.password}
                  helperText={errors.password}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color={validation.password ? 'success' : 'action'} />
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
                  <Box sx={{ mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Typography variant="caption">Password Strength</Typography>
                      <Typography variant="caption" color={`${getPasswordStrengthColor()}.main`}>
                        {getPasswordStrengthText()}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={passwordStrength}
                      color={getPasswordStrengthColor()}
                      sx={{ mt: 0.5, height: 6, borderRadius: 3 }}
                    />
                  </Box>
                )}
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color={validation.confirmPassword ? 'success' : 'action'} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        {validation.confirmPassword ? (
                          <CheckCircle color="success" />
                        ) : (
                          <IconButton
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            edge="end"
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        )}
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    Password Requirements:
                  </Typography>
                  <Box component="ul" sx={{ pl: 2, m: 0 }}>
                    <li>At least 6 characters long</li>
                    <li>Recommended: Mix of uppercase and lowercase letters</li>
                    <li>Recommended: Contains at least one number</li>
                    <li>Recommended: Special characters for extra security</li>
                  </Box>
                </Alert>
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2">
                      I agree to the{' '}
                      <Link to="/terms" className="auth-link" style={{ color: '#1976d2', textDecoration: 'none' }}>
                        Terms and Conditions
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy" className="auth-link" style={{ color: '#1976d2', textDecoration: 'none' }}>
                        Privacy Policy
                      </Link>
                    </Typography>
                  }
                />
              </Grid>
            </Grid>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="auth-container register-container">
      <div className="animated-background">
        <div className="gradient-sphere sphere-1"></div>
        <div className="gradient-sphere sphere-2"></div>
        <div className="gradient-sphere sphere-3"></div>
        <div className="gradient-sphere sphere-4"></div>
      </div>
      
      <Container maxWidth="md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Paper elevation={24} className="auth-paper register-paper" sx={{ p: 4 }}>
            <Box className="auth-header" sx={{ textAlign: 'center', mb: 3 }}>
              <Avatar className="auth-avatar" sx={{ width: 60, height: 60, margin: '0 auto', mb: 2, bgcolor: 'primary.main' }}>
                <School />
              </Avatar>
              <Typography variant="h4" className="auth-title" sx={{ mb: 1, fontWeight: 'bold' }}>
                Join StudyBuzz
              </Typography>
              <Typography variant="subtitle1" className="auth-subtitle" color="text.secondary">
                Create your account and start your learning journey
              </Typography>
            </Box>

            <Stepper activeStep={activeStep} className="registration-stepper" sx={{ mb: 4 }}>
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel
                    StepIconProps={{
                      completed: index < activeStep,
                      error: false
                    }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>

            <form onSubmit={handleSubmit} className="auth-form">
              <AnimatePresence mode="wait">
                {renderStepContent()}
              </AnimatePresence>

              <Box className="step-actions" sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  className="back-button"
                  startIcon={<ArrowBack />}
                  variant="outlined"
                >
                  Back
                </Button>
                
                {activeStep === steps.length - 1 ? (
                  <Button
                    type="submit"
                    variant="contained"
                    className="auth-submit-btn"
                    disabled={loading || !agreedToTerms}
                    endIcon={loading ? null : <CheckCircle />}
                  >
                    {loading ? 'Creating Account...' : 'Complete Registration'}
                  </Button>
                ) : (
                  <Button
                    variant="contained"
                    onClick={handleNext}
                    className="next-button"
                    endIcon={<ArrowForward />}
                  >
                    Next
                  </Button>
                )}
              </Box>

              {loading && (
                <LinearProgress className="loading-progress" sx={{ mt: 2 }} />
              )}
            </form>

            <Divider className="auth-divider" sx={{ my: 3 }}>
              <Typography variant="body2" color="textSecondary">
                OR SIGN UP WITH
              </Typography>
            </Divider>

            <Box className="social-auth" sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
              <Tooltip title="Sign up with Google">
                <IconButton
                  className="social-btn google"
                  onClick={() => handleSocialSignup('google')}
                  sx={{ border: '1px solid #ddd' }}
                >
                  <Google />
                </IconButton>
              </Tooltip>
              <Tooltip title="Sign up with GitHub">
                <IconButton
                  className="social-btn github"
                  onClick={() => handleSocialSignup('github')}
                  sx={{ border: '1px solid #ddd' }}
                >
                  <GitHub />
                </IconButton>
              </Tooltip>
              <Tooltip title="Sign up with LinkedIn">
                <IconButton
                  className="social-btn linkedin"
                  onClick={() => handleSocialSignup('linkedin')}
                  sx={{ border: '1px solid #ddd' }}
                >
                  <LinkedIn />
                </IconButton>
              </Tooltip>
            </Box>

            <Box className="auth-footer" sx={{ textAlign: 'center', mt: 3 }}>
              <Typography variant="body2">
                Already have an account?{' '}
                <Link to="/login" className="auth-link" style={{ color: '#1976d2', textDecoration: 'none', fontWeight: 'bold' }}>
                  Sign in here
                </Link>
              </Typography>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </div>
  );
};

export default Register;