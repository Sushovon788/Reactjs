/**
 * =================================
 * StudyBuzz Application Constants
 * =================================
 */

// API & Environment
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
export const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:5000';
export const NODE_ENV = process.env.NODE_ENV || 'development';

// Application Information
export const APP_NAME = 'StudyBuzz';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'An educational video platform for students.';
export const COMPANY_NAME = 'StudyBuzz Inc.';
export const CONTACT_EMAIL = 'support@studybuzz.com';
export const COPYRIGHT_YEAR = new Date().getFullYear();

// Default Values
export const DEFAULT_AVATAR = '/images/default_avatar.png';
export const DEFAULT_THUMBNAIL = '/images/default_thumbnail.png';
export const VIDEOS_PER_PAGE = 12;
export const COMMENTS_PER_PAGE = 10;
export const NOTIFICATIONS_PER_PAGE = 15;
export const DEFAULT_THEME = 'light';
export const DEFAULT_LANGUAGE = 'en';

// Regex Patterns for Validation
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
export const URL_REGEX = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
export const YOUTUBE_URL_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)\/.+$/;

// User Roles
export const USER_ROLES = {
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
  ADMIN: 'admin',
};

// Social Media Links
export const SOCIAL_LINKS = {
  FACEBOOK: 'https://facebook.com/studybuzz',
  TWITTER: 'https://twitter.com/studybuzz',
  LINKEDIN: 'https://linkedin.com/company/studybuzz',
  INSTAGRAM: 'https://instagram.com/studybuzz',
  GITHUB: 'https://github.com/studybuzz',
};

// Breakpoints for Responsive Design (in pixels)
export const BREAKPOINTS = {
  MOBILE_S: 320,
  MOBILE_M: 375,
  MOBILE_L: 425,
  TABLET: 768,
  LAPTOP: 1024,
  LAPTOP_L: 1440,
  DESKTOP: 2560,
};

// Colors for UI Elements (can be used for theming)
export const COLORS = {
  PRIMARY: '#6C63FF',
  SECONDARY: '#FF6584',
  SUCCESS: '#4CAF50',
  WARNING: '#FF9800',
  ERROR: '#F44336',
  INFO: '#2196F3',
  LIGHT_BG: '#F5F7FA',
  DARK_BG: '#1A1A2E',
};

// Keyboard Shortcuts
export const KEYBOARD_SHORTCUTS = {
  PLAY_PAUSE: 'k',
  MUTE: 'm',
  FULLSCREEN: 'f',
  NEXT_VIDEO: 'Shift+N',
  PREV_VIDEO: 'Shift+P',
  SEARCH: 'Ctrl+k',
  TOGGLE_SIDEBAR: 'b',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  NEW_VIDEO: 'new_video',
  COMMENT_REPLY: 'comment_reply',
  VIDEO_LIKE: 'video_like',
  NEW_FOLLOWER: 'new_follower',
  ACHIEVEMENT_UNLOCKED: 'achievement_unlocked',
  SYSTEM_ANNOUNCEMENT: 'system_announcement',
};

// Subscription Plan IDs
export const PLANS = {
  FREE: 'free',
  BASIC: 'basic',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise',
};

// Local Storage Keys
export const LOCAL_STORAGE_KEYS = {
  TOKEN: 'authToken',
  USER: 'userProfile',
  THEME: 'appTheme',
  LANGUAGE: 'appLanguage',
  SIDEBAR_MINI: 'sidebarMiniMode',
  PINNED_ITEMS: 'pinnedSidebarItems',
  SEARCH_HISTORY: 'searchHistory',
};

// Quiz Constants
export const QUIZ_DIFFICULTY_LEVELS = ['easy', 'medium', 'hard', 'expert'];
export const QUIZ_PASSING_SCORE = 70; // Percentage

// Cache Durations (in seconds)
export const CACHE_DURATIONS = {
  CATEGORIES: 3600, // 1 hour
  TRENDING: 600,    // 10 minutes
  USER_STATS: 300,  // 5 minutes
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your internet connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
  NOT_FOUND: 'The requested resource was not found.',
};

// Export all constants as a single object for easy import
const constants = {
  API_BASE_URL,
  WS_URL,
  NODE_ENV,
  APP_NAME,
  APP_VERSION,
  DEFAULT_AVATAR,
  DEFAULT_THUMBNAIL,
  VIDEOS_PER_PAGE,
  EMAIL_REGEX,
  PASSWORD_REGEX,
  USER_ROLES,
  SOCIAL_LINKS,
  BREAKPOINTS,
  COLORS,
  KEYBOARD_SHORTCUTS,
  NOTIFICATION_TYPES,
  PLANS,
  LOCAL_STORAGE_KEYS,
  ERROR_MESSAGES,
};

export default constants;