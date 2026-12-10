/**
 * API Client for SuryaTrip REST Backend
 */

const BASE_URL = '/api';

export class ApiError extends Error {
  constructor(message, status = 500, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('suryatrip_token') || localStorage.getItem('tripnusa_token');

  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);

  let data = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const message = data?.message || (typeof data === 'string' ? data : 'Terjadi kesalahan sistem.');
    throw new ApiError(message, response.status, data?.errors);
  }

  return data;
}

export const api = {
  // Auth
  login: (credentials) => request('/login', { method: 'POST', body: credentials }),
  register: (userData) => request('/register', { method: 'POST', body: userData }),
  logout: () => request('/logout', { method: 'POST' }),
  getMe: () => request('/me'),
  updateProfile: (data) => request('/me', { method: 'PUT', body: data }),

  // Public Catalog
  getDestinations: () => request('/destinations'),
  getDestination: (slug) => request(`/destinations/${slug}`),
  getPackages: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/tour-packages${query ? `?${query}` : ''}`);
  },
  getFeaturedPackages: () => request('/tour-packages/featured'),
  getPackage: (slug) => request(`/tour-packages/${slug}`),

  // Customer Bookings
  getMyBookings: (page = 1) => request(`/me/bookings?page=${page}`),
  createBooking: (bookingData) => request('/bookings', { method: 'POST', body: bookingData }),
  getBooking: (bookingCode) => request(`/bookings/${bookingCode}`),
  cancelBooking: (bookingCode) => request(`/bookings/${bookingCode}/cancel`, { method: 'POST' }),

  // Payment
  initiatePayment: (bookingCode, paymentMethod = 'qris') =>
    request(`/bookings/${bookingCode}/payments`, { method: 'POST', body: { payment_method: paymentMethod } }),
  simulatePaymentSuccess: (providerReference) =>
    request(`/payments/simulate/${providerReference}`, { method: 'POST' }),

  // Admin
  admin: {
    getOverview: () => request('/admin/overview'),
    getSalesReport: (startDate, endDate) => {
      const params = new URLSearchParams();
      if (startDate) params.append('start_date', startDate);
      if (endDate) params.append('end_date', endDate);
      const query = params.toString();
      return request(`/admin/reports/sales${query ? `?${query}` : ''}`);
    },

    // Destinations
    getDestinations: () => request('/admin/destinations'),
    createDestination: (data) => request('/admin/destinations', { method: 'POST', body: data }),
    updateDestination: (id, data) => request(`/admin/destinations/${id}`, { method: 'PUT', body: data }),
    deleteDestination: (id) => request(`/admin/destinations/${id}`, { method: 'DELETE' }),

    // Packages
    getPackages: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/admin/tour-packages${query ? `?${query}` : ''}`);
    },
    getPackage: (id) => request(`/admin/tour-packages/${id}`),
    createPackage: (data) => request('/admin/tour-packages', { method: 'POST', body: data }),
    updatePackage: (id, data) => request(`/admin/tour-packages/${id}`, { method: 'PUT', body: data }),
    deletePackage: (id) => request(`/admin/tour-packages/${id}`, { method: 'DELETE' }),

    // Departures
    getDepartures: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/admin/departures${query ? `?${query}` : ''}`);
    },
    createDeparture: (data) => request('/admin/departures', { method: 'POST', body: data }),
    updateDeparture: (id, data) => request(`/admin/departures/${id}`, { method: 'PUT', body: data }),
    deleteDeparture: (id) => request(`/admin/departures/${id}`, { method: 'DELETE' }),

    // Bookings
    getBookings: (params = {}) => {
      const query = new URLSearchParams(params).toString();
      return request(`/admin/bookings${query ? `?${query}` : ''}`);
    },
    getBooking: (id) => request(`/admin/bookings/${id}`),
    updateBookingStatus: (id, status, notes = null) =>
      request(`/admin/bookings/${id}/status`, { method: 'PATCH', body: { status, notes } }),
  },
};
