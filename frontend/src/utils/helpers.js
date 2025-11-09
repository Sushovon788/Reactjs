import { formatDistanceToNow, parseISO } from 'date-fns';

/**
 * =================================
 * StudyBuzz Helper Functions
 * =================================
 */

/**
 * Formats a number into a compact, human-readable string (e.g., 1.2K, 3.4M).
 * @param {number} num - The number to format.
 * @returns {string} The formatted number string.
 */
export const formatCompactNumber = (num) => {
  if (num === null || num === undefined) return '0';
  if (num < 1000) return num.toString();
  if (num < 1000000) return `${(num / 1000).toFixed(1)}K`;
  if (num < 1000000000) return `${(num / 1000000).toFixed(1)}M`;
  return `${(num / 1000000000).toFixed(1)}B`;
};

/**
 * Formats video duration from seconds into a "HH:MM:SS" or "MM:SS" string.
 * @param {number} seconds - The duration in seconds.
 * @returns {string} The formatted duration string.
 */
export const formatDuration = (seconds) => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const date = new Date(seconds * 1000);
  const hh = date.getUTCHours();
  const mm = date.getUTCMinutes();
  const ss = date.getUTCSeconds().toString().padStart(2, '0');

  if (hh > 0) {
    return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
  }
  return `${mm}:${ss}`;
};

/**
 * Generates a "time ago" string from a date string or Date object.
 * @param {string | Date} date - The date to compare.
 * @returns {string} A relative time string (e.g., "5 minutes ago").
 */
export const getTimeAgo = (date) => {
  if (!date) return 'Just now';
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(dateObj, { addSuffix: true });
  } catch (error) {
    console.error('Invalid date for getTimeAgo:', date);
    return 'a while ago';
  }
};

/**
 * Truncates a string to a specified length and adds an ellipsis.
 * @param {string} str - The string to truncate.
 * @param {number} length - The maximum length of the string.
 * @returns {string} The truncated string.
 */
export const truncateText = (str, length) => {
  if (!str) return '';
  return str.length > length ? `${str.substring(0, length)}...` : str;
};

/**
 * Generates a color from a string. Useful for creating consistent avatars.
 * @param {string} string - The input string.
 * @returns {string} A hex color code.
 */
export const stringToColor = (string) => {
  let hash = 0;
  for (let i = 0; i < string.length; i += 1) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }

  let color = '#';
  for (let i = 0; i < 3; i += 1) {
    const value = (hash >> (i * 8)) & 0xff;
    color += `00${value.toString(16)}`.slice(-2);
  }
  return color;
};

/**
 * Creates an avatar's children and style from a name.
 * @param {string} name - The user's name.
 * @returns {object} An object with sx (styles) and children (initials).
 */
export const stringAvatar = (name) => {
  if (!name) return {};
  const nameParts = name.split(' ');
  const initials = nameParts.length > 1
    ? `${nameParts[0][0]}${nameParts[1][0]}`
    : name[0];

  return {
    sx: {
      bgcolor: stringToColor(name),
    },
    children: initials.toUpperCase(),
  };
};

/**
 * Capitalizes the first letter of a string.
 * @param {string} str - The string to capitalize.
 * @returns {string} The capitalized string.
 */
export const capitalizeFirstLetter = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Scrolls the page to the top smoothly.
 */
export const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
};

/**
 * Debounces a function, delaying its execution.
 * @param {function} func - The function to debounce.
 * @param {number} delay - The delay in milliseconds.
 * @returns {function} The debounced function.
 */
export const debounce = (func, delay = 300) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
};

/**
 * Throttles a function, limiting its execution rate.
 * @param {function} func - The function to throttle.
 * @param {number} limit - The time limit in milliseconds.
 * @returns {function} The throttled function.
 */
export const throttle = (func, limit = 300) => {
  let inThrottle;
  return (...args) => {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Parses query parameters from a URL string.
 * @param {string} url - The URL string.
 * @returns {object} An object containing the query parameters.
 */
export const getQueryParams = (url) => {
  const params = {};
  new URLSearchParams(url.split('?')[1]).forEach((value, key) => {
    params[key] = value;
  });
  return params;
};

/**
 * Generates a unique ID (useful for frontend-only keys).
 * @returns {string} A unique string.
 */
export const generateUniqueId = () => {
  return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Copies text to the clipboard.
 * @param {string} text - The text to copy.
 * @returns {Promise<void>}
 */
export const copyToClipboard = async (text) => {
  if (navigator.clipboard) {
    await navigator.clipboard.writeText(text);
  } else {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  }
};

/**
 * Checks if the current environment is production.
 * @returns {boolean} True if in production, false otherwise.
 */
export const isProduction = () => {
  return process.env.NODE_ENV === 'production';
};

/**
 * A safe way to access nested object properties.
 * @param {object} obj - The object to query.
 * @param {string} path - The path of the property to retrieve (e.g., 'a.b.c').
 * @param {*} defaultValue - The default value to return if the property is not found.
 * @returns {*} The value of the property or the default value.
 */
export const getNested = (obj, path, defaultValue = undefined) => {
  const travel = (regexp) =>
    String.prototype.split
      .call(path, regexp)
      .filter(Boolean)
      .reduce((res, key) => (res !== null && res !== undefined ? res[key] : res), obj);
  const result = travel(/[,[```]+?/) || travel(/[,[```.]+?/);
  return result === undefined || result === obj ? defaultValue : result;
};

/**
 * Sleeps for a specified duration (useful for async testing/demos).
 * @param {number} ms - The duration in milliseconds.
 * @returns {Promise<void>}
 */
export const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Formats a file size from bytes into a human-readable string.
 * @param {number} bytes - The file size in bytes.
 * @param {number} [decimals=2] - The number of decimal places.
 * @returns {string} The formatted file size.
 */
export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

/**
 * Extracts a YouTube video ID from various URL formats.
 * @param {string} url - The YouTube URL.
 * @returns {string|null} The video ID or null if not found.
 */
export const getYouTubeID = (url) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};