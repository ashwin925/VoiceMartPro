import { logClientAction, logClientError } from '../utils/debug.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const request = async (path, options = {}) => {
  logClientAction('API request', {
    path,
    method: options.method || 'GET'
  });

  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...options.headers
    },
    ...options
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    logClientError('API response failed', {
      path,
      method: options.method || 'GET',
      status: response.status,
      data
    });
    throw new Error(data.message || 'Request failed.');
  }

  logClientAction('API response ok', {
    path,
    method: options.method || 'GET',
    status: response.status
  });
  return data;
};

export const api = {
  getProducts: () => request('/products'),
  lookupUser: (username) =>
    request('/auth/lookup', {
      method: 'POST',
      body: JSON.stringify({ username })
    }),
  login: (body) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
  register: (body) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(body)
    }),
  getSession: (token) => request('/auth/session', { token }),
  getCommerceState: (token) => request('/commerce/state', { token }),
  addToCart: (token, productId) =>
    request('/commerce/cart', {
      method: 'POST',
      token,
      body: JSON.stringify({ productId })
    }),
  addToGetNow: (token, productId) =>
    request('/commerce/get-now', {
      method: 'POST',
      token,
      body: JSON.stringify({ productId })
    }),
  recordSearch: (token, keyword) =>
    request('/commerce/search', {
      method: 'POST',
      token,
      body: JSON.stringify({ keyword })
    }),
  summarizeCart: (token) => request('/commerce/cart/summary', { token }),
  updateRecommendations: (token, body) =>
    request('/commerce/recommendations', {
      method: 'POST',
      token,
      body: JSON.stringify(body)
    }),
  requestWishlist: (token, product) =>
    request('/wishlist/request', {
      method: 'POST',
      token,
      body: JSON.stringify({ product })
    }),
  removeWishlist: (token, product) =>
    request('/wishlist/request', {
      method: 'DELETE',
      token,
      body: JSON.stringify({ product })
    }),
  askChat: (token, prompt) =>
    request('/chat', {
      method: 'POST',
      token,
      body: JSON.stringify({ prompt })
    })
};
