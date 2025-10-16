export interface Restaurant {
  id: number;
  name: string;
  location: string;
  rating: number;
  createdDate: string;
  modifiedDate: string;
}

export interface Dish {
  id: number;
  restaurantId: number;
  name: string;
  category: string;
  price: number;
  popularityScore: number;
  availabilityStatus: 'available' | 'out_of_stock' | 'discontinued';
  createdDate: string;
  modifiedDate: string;
}

export interface Order {
  id: number;
  restaurantId: number;
  userId: number;
  totalCost: number;
  orderTime: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  createdDate: string;
  modifiedDate: string;
  restaurant?: Restaurant;
  orderItems?: OrderItem[];
  delivery?: Delivery;
}

export interface OrderItem {
  id: number;
  orderId: number;
  dishId: number;
  quantity: number;
  price: number;
  createdDate: string;
  modifiedDate: string;
  dish?: Dish;
}

export interface Delivery {
  id: number;
  orderId: number;
  assignedDriver: string;
  deliveryTime?: string;
  estimatedDeliveryDuration: number;
  status: 'assigned' | 'picked_up' | 'in_transit' | 'delivered' | 'failed';
  createdDate: string;
  modifiedDate: string;
  order?: Order;
}

export interface PopularDish {
  dish_id: number;
  dish_name: string;
  dish_category: string;
  dish_price: number;
  dish_popularityScore: number;
  totalSold: number;
  orderCount: number;
}

export interface DeliveryTimeAnalytics {
  timeWindow: string;
  startDate: string;
  endDate: string;
  averageDeliveryTime: number;
  totalDeliveries: number;
  minDeliveryTime: number;
  maxDeliveryTime: number;
}

export interface PeakOrderingTime {
  hour: number;
  orderCount: number;
  averageOrderValue: number;
  [key: string]: unknown;
}

export interface RestaurantAnalytics {
  restaurantId: number;
  totalOrders: number;
  completedOrders: number;
  completionRate: number;
  averageOrderValue: number;
  popularDishes: PopularDish[];
  peakHours: PeakOrderingTime[];
}

export interface SystemWideAnalytics {
  totalOrders: number;
  totalDeliveries: number;
  averageDeliveryTime: number;
  totalRevenue?: number;
  averageOrderValue?: number;
  peakHours: PeakOrderingTime[];
  topRestaurants: unknown[];
}
