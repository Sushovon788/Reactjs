// jest-dom adds custom jest matchers for asserting on DOM nodes.
import '@testing-library/jest-dom';
import { server } from './mocks/server.js'; // For mocking API calls with MSW

// Establish API mocking before all tests.
beforeAll(() => server.listen());

// Reset any request handlers that we may add during the tests,
// so they don't affect other tests.
afterEach(() => server.resetHandlers());

// Clean up after the tests are finished.
afterAll(() => server.close());

// Mock global objects that might not be available in Jest's JSDOM environment
// Example: Mocking localStorage
const localStorageMock = (function() {
  let store = {};
  return {
    getItem: function(key) {
      return store[key] || null;
    },
    setItem: function(key, value) {
      store[key] = value.toString();
    },
    removeItem: function(key) {
      delete store[key];
    },
    clear: function() {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

// Example: Mocking IntersectionObserver (useful for lazy loading tests)
const mockIntersectionObserver = class {
  constructor(callback) {
    this.callback = callback;
  }
  observe(target) {
    // Immediately trigger the callback as if the element is visible
    this.callback([{ isIntersecting: true, target }]);
  }
  unobserve() {}
  disconnect() {}
};

window.IntersectionObserver = mockIntersectionObserver;

// Example: Mocking window.scrollTo
window.scrollTo = jest.fn();