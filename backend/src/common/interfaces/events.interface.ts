import { OrderStatus } from '../enums/order-status.enum';

export interface OrderCreatedEvent {
  orderId: number;
  restaurantId: number;
  userId: number;
  totalCost: number;
  orderTime: Date;
  status: OrderStatus;
  assignedDriver?: string;
}

export interface OrderStatusChangedEvent {
  orderId: number;
  restaurantId: number;
  userId: number;
  oldStatus: OrderStatus;
  newStatus: OrderStatus;
  timestamp: Date;
}

export interface DeliveryAssignedEvent {
  orderId: number;
  deliveryId: number;
  assignedDriver: string;
  estimatedDeliveryDuration: number;
}

export interface DeliveryCompletedEvent {
  orderId: number;
  deliveryId: number;
  actualDeliveryTime: Date;
  estimatedDeliveryDuration: number;
}
