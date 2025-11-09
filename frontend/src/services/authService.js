import api from './api';
import toast from 'react-hot-toast';

const authService = {
  /**
   * Register a new user
   * @param {object} userData - User registration data
   * @returns {Promise<object>}
   */
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      toast.success('Registration successful! Please check your email for verification.');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
      throw error;
    }
  },

  /**
   * Log in a user
   * @param {object} credentials - User email and password
   * @returns {Promise<object>}
   */
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      toast.success(`Welcome back, ${response.data.user.name}!`);
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      throw error;
    }
  },

  /**
   * Log out the current user
   * @returns {Promise<void>}
   */
  logout: async () => {
    try {
      await api.post('/auth/logout');
      toast.success('Logged out successfully');
    } catch (error) {
      // Handle logout error silently as user is being logged out anyway
      console.error('Logout error:', error);
    }
  },

  /**
   * Get the current authenticated user's profile
   * @returns {Promise<object>}
   */
  getMe: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      throw error;
    }
  },

  /**
   * Update the current user's profile
   * @param {object} profileData - Updated profile information
   * @returns {Promise<object>}
   */
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/auth/profile', profileData);
      toast.success('Profile updated successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
      throw error;
    }
  },

  /**
   * Change the current user's password
   * @param {object} passwordData - Current and new passwords
   * @returns {Promise<object>}
   */
  updatePassword: async (passwordData) => {
    try {
      const response = await api.put('/auth/password', passwordData);
      toast.success('Password changed successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
      throw error;
    }
  },

  /**
   * Send a password reset email
   * @param {string} email - User's email address
   * @returns {Promise<object>}
   */
  forgotPassword: async (email) => {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      toast.success('Password reset link sent to your email');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send reset link');
      throw error;
    }
  },

  /**
   * Reset password using a token
   * @param {string} token - Password reset token
   * @param {string} password - New password
   * @returns {Promise<object>}
   */
  resetPassword: async (token, password) => {
    try {
      const response = await api.post(`/auth/reset-password/${token}`, { password });
      toast.success('Password has been reset successfully');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password');
      throw error;
    }
  },

  /**
   * Verify user's email address
   * @param {string} token - Email verification token
   * @returns {Promise<object>}
   */
  verifyEmail: async (token) => {
    try {
      const response = await api.get(`/auth/verify-email/${token}`);
      toast.success('Email verified successfully!');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Email verification failed');
      throw error;
    }
  },

  /**
   * Resend the email verification link
   * @param {string} email - User's email address
   * @returns {Promise<object>}
   */
  resendVerification: async (email) => {
    try {
      const response = await api.post('/auth/resend-verification', { email });
      toast.success('Verification email resent');
      return response.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend verification email');
      throw error;
    }
  },

  /**
   * Handle social media login callbacks
   * @param {string} provider - Social media provider (e.g., 'google')
   * @param {string} code - Authorization code from provider
   * @returns {Promise<object>}
   */
  socialLoginCallback: async (provider, code) => {
    try {
      const response = await api.get(`/auth/${provider}/callback`, {
        params: { code }
      });
      toast.success(`Successfully logged in with ${provider}`);
      return response.data;
    } catch (error) {
      toast.error(`Failed to login with ${provider}`);
      throw error;
    }
  },

  /**
   * Enable two-factor authentication
   * @returns {Promise<object>}
   */
  enable2FA: async () => {
    try {
      const response = await api.post('/auth/enable-2fa');
      toast.success('2FA enabled. Please scan the QR code.');
      return response.data;
    } catch (error) {
      toast.error('Failed to enable 2FA');
      throw error;
    }
  },

  /**
   * Verify and confirm two-factor authentication
   * @param {string} code - 2FA code from authenticator app
   * @returns {Promise<object>}
   */
  verify2FA: async (code) => {
    try {
      const response = await api.post('/auth/verify-2fa', { code });
      toast.success('2FA successfully verified and enabled');
      return response.data;
    } catch (error) {
      toast.error('Invalid 2FA code');
      throw error;
    }
  },

  /**
   * Disable two-factor authentication
   * @param {string} password - User's current password for confirmation
   * @returns {Promise<object>}
   */
  disable2FA: async (password) => {
    try {
      const response = await api.post('/auth/disable-2fa', { password });
      toast.success('2FA disabled successfully');
      return response.data;
    } catch (error) {
      toast.error('Failed to disable 2FA');
      throw error;
    }
  }
};

export default authService;