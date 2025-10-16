import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Restaurants
export const restaurantsApi = {
  getAll: () => api.get('/restaurants'),
  getById: (id: number) => api.get(`/restaurants/${id}`),
  create: (data: unknown) => api.post('/restaurants', data),
  update: (id: number, data: unknown) => api.patch(`/restaurants/${id}`, data),
  delete: (id: number) => api.delete(`/restaurants/${id}`),
};

// Dishes
export const dishesApi = {
  getAll: (restaurantId?: number) => 
    api.get('/dishes', { params: { restaurantId } }),
  getById: (id: number) => api.get(`/dishes/${id}`),
  create: (data: unknown) => api.post('/dishes', data),
  update: (id: number, data: unknown) => api.patch(`/dishes/${id}`, data),
  updateAvailability: (id: number, status: string) => 
    api.patch(`/dishes/${id}/availability`, { status }),
  updatePopularity: (id: number, score: number) => 
    api.patch(`/dishes/${id}/popularity`, { score }),
  delete: (id: number) => api.delete(`/dishes/${id}`),
};

// Orders
export const ordersApi = {
  getAll: () => api.get('/orders'),
  getById: (id: number) => api.get(`/orders/${id}`),
  getActive: () => api.get('/orders/active'),
  getByRestaurant: (restaurantId: number) => 
    api.get(`/orders/restaurant/${restaurantId}`),
  create: (data: unknown) => api.post('/orders', data),
  updateStatus: (id: number, status: string) => 
    api.patch(`/orders/${id}/status`, null, { params: { status } }),
};

// Deliveries
export const deliveriesApi = {
  getAll: () => api.get('/deliveries'),
  getById: (id: number) => api.get(`/deliveries/${id}`),
  getActive: () => api.get('/deliveries/active'),
  getByDriver: (driverName: string) => 
    api.get(`/deliveries/driver/${driverName}`),
  getStats: () => api.get('/deliveries/stats'),
  create: (data: unknown) => api.post('/deliveries', data),
  updateStatus: (id: number, status: string) => 
    api.patch(`/deliveries/${id}/status`, null, { params: { status } }),
};

// Analytics
export const analyticsApi = {
  getPopularDishes: (restaurantId: number, limit?: number) => 
    api.get(`/analytics/popular-dishes/${restaurantId}`, { 
      params: { limit } 
    }),
  getDeliveryTimes: (params: unknown) => 
    api.get('/analytics/delivery-times', { params }),
  getPeakOrderingTimes: (restaurantId?: number) => 
    api.get('/analytics/peak-ordering-times', { 
      params: { restaurantId } 
    }),
  getRestaurantAnalytics: (restaurantId: number) => 
    api.get(`/analytics/restaurant/${restaurantId}`),
  getSystemWideAnalytics: () => api.get('/analytics/system-wide'),
  getRealTimeAnalytics: () => api.get('/analytics/real-time'),
  getLiveMetrics: () => api.get('/analytics/live-metrics'),
};

export default api;
