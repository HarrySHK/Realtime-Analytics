import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisFallbackService } from './redis-fallback.service';
import { OrderCreatedEvent, OrderStatusChangedEvent, DeliveryAssignedEvent, DeliveryCompletedEvent } from '../../common/interfaces/events.interface';

@Injectable()
export class EventsService implements OnModuleInit {
  private readonly streams = {
    orderCreated: 'order:created',
    orderStatusChanged: 'order:status:changed',
    deliveryAssigned: 'delivery:assigned',
    deliveryCompleted: 'delivery:completed'
  };

  constructor(
    private configService: ConfigService,
    private redisFallback: RedisFallbackService
  ) {}

  async onModuleInit() {
    // Create consumer groups for all streams
    await this.createConsumerGroups();
  }

  private async createConsumerGroups() {
    try {
      // Create consumer groups using fallback service
      await this.redisFallback.createConsumerGroup(this.streams.orderCreated, 'analytics-group');
      await this.redisFallback.createConsumerGroup(this.streams.orderStatusChanged, 'analytics-group');
      await this.redisFallback.createConsumerGroup(this.streams.deliveryAssigned, 'analytics-group');
      await this.redisFallback.createConsumerGroup(this.streams.deliveryCompleted, 'analytics-group');

      console.log('✅ Redis Streams consumer groups created successfully');
    } catch (error) {
      console.error('Error creating consumer groups:', error);
    }
  }

  async publishOrderCreated(event: OrderCreatedEvent): Promise<void> {
    await this.redisFallback.publishEvent(this.streams.orderCreated, {
      orderId: event.orderId.toString(),
      restaurantId: event.restaurantId.toString(),
      userId: event.userId.toString(),
      totalCost: event.totalCost.toString(),
      orderTime: event.orderTime.toISOString(),
      status: event.status,
      assignedDriver: event.assignedDriver || ''
    });
  }

  async publishOrderStatusChanged(event: OrderStatusChangedEvent): Promise<void> {
    await this.redisFallback.publishEvent(this.streams.orderStatusChanged, {
      orderId: event.orderId.toString(),
      restaurantId: event.restaurantId.toString(),
      userId: event.userId.toString(),
      oldStatus: event.oldStatus,
      newStatus: event.newStatus,
      timestamp: event.timestamp.toISOString()
    });
  }

  async publishDeliveryAssigned(event: DeliveryAssignedEvent): Promise<void> {
    await this.redisFallback.publishEvent(this.streams.deliveryAssigned, {
      orderId: event.orderId.toString(),
      deliveryId: event.deliveryId.toString(),
      assignedDriver: event.assignedDriver,
      estimatedDeliveryDuration: event.estimatedDeliveryDuration.toString()
    });
  }

  async publishDeliveryCompleted(event: DeliveryCompletedEvent): Promise<void> {
    await this.redisFallback.publishEvent(this.streams.deliveryCompleted, {
      orderId: event.orderId.toString(),
      deliveryId: event.deliveryId.toString(),
      actualDeliveryTime: event.actualDeliveryTime.toISOString(),
      estimatedDeliveryDuration: event.estimatedDeliveryDuration.toString()
    });
  }

  async subscribeToOrderCreated(callback: (event: OrderCreatedEvent) => void): Promise<void> {
    try {
      await this.redisFallback.subscribeToStream(
        this.streams.orderCreated,
        'analytics-group',
        'analytics-consumer',
        (data: any) => {
          const event: OrderCreatedEvent = {
            orderId: parseInt(data.orderId),
            restaurantId: parseInt(data.restaurantId),
            userId: parseInt(data.userId),
            totalCost: parseFloat(data.totalCost),
            orderTime: new Date(data.orderTime),
            status: data.status as any,
            assignedDriver: data.assignedDriver || undefined
          };
          callback(event);
        }
      );
    } catch (error) {
      console.error('Error setting up order created subscription:', error);
    }
  }

  async subscribeToOrderStatusChanged(callback: (event: OrderStatusChangedEvent) => void): Promise<void> {
    try {
      await this.redisFallback.subscribeToStream(
        this.streams.orderStatusChanged,
        'analytics-group',
        'analytics-consumer',
        (data: any) => {
          const event: OrderStatusChangedEvent = {
            orderId: parseInt(data.orderId),
            restaurantId: parseInt(data.restaurantId),
            userId: parseInt(data.userId),
            oldStatus: data.oldStatus as any,
            newStatus: data.newStatus as any,
            timestamp: new Date(data.timestamp)
          };
          callback(event);
        }
      );
    } catch (error) {
      console.error('Error setting up order status changed subscription:', error);
    }
  }
}
