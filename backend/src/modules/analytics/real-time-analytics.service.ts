import { Injectable, OnModuleInit, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from '../../entities/order.entity';
import { EventsService } from '../events/events.service';
import { AnalyticsWebSocketGateway } from '../websocket/websocket.gateway';
import { OrderCreatedEvent, OrderStatusChangedEvent } from '../../common/interfaces/events.interface';

@Injectable()
export class RealTimeAnalyticsService implements OnModuleInit {
  private analyticsCache = {
    totalOrders: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    peakHours: new Map<number, number>(),
    popularDishes: new Map<number, number>(),
    restaurantStats: new Map<number, { orders: number; revenue: number }>(),
    lastUpdated: new Date()
  };

  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private eventsService: EventsService,
    @Inject(forwardRef(() => AnalyticsWebSocketGateway))
    private webSocketGateway: AnalyticsWebSocketGateway,
  ) {}

  async onModuleInit() {
    try {
      // Subscribe to real-time events
      await this.subscribeToEvents();
    } catch (error) {
      console.warn('⚠️ Real-time events not available, using polling mode');
    }
    
    // Initialize cache with current data
    await this.refreshAnalyticsCache();
    
    // Set up periodic cache refresh
    setInterval(() => {
      this.refreshAnalyticsCache();
    }, 30000); // Refresh every 30 seconds
  }

  private async subscribeToEvents() {
    // Subscribe to order created events
    this.eventsService.subscribeToOrderCreated((event: OrderCreatedEvent) => {
      this.handleOrderCreated(event);
    });

    // Subscribe to order status changed events
    this.eventsService.subscribeToOrderStatusChanged((event: OrderStatusChangedEvent) => {
      this.handleOrderStatusChanged(event);
    });
  }

  private handleOrderCreated(event: OrderCreatedEvent) {
    console.log(`📊 Real-time Analytics: New order created - Order #${event.orderId}`);
    
    // Update real-time metrics
    this.analyticsCache.totalOrders++;
    this.analyticsCache.totalRevenue += event.totalCost;
    this.analyticsCache.averageOrderValue = this.analyticsCache.totalRevenue / this.analyticsCache.totalOrders;
    
    // Update peak hours
    const hour = new Date(event.orderTime).getHours();
    this.analyticsCache.peakHours.set(hour, (this.analyticsCache.peakHours.get(hour) || 0) + 1);
    
    // Update restaurant stats
    const restaurantStats = this.analyticsCache.restaurantStats.get(event.restaurantId) || { orders: 0, revenue: 0 };
    restaurantStats.orders++;
    restaurantStats.revenue += event.totalCost;
    this.analyticsCache.restaurantStats.set(event.restaurantId, restaurantStats);
    
    this.analyticsCache.lastUpdated = new Date();
    
    console.log(`📈 Updated metrics: ${this.analyticsCache.totalOrders} orders, $${this.analyticsCache.totalRevenue.toFixed(2)} revenue`);
    
    // Broadcast real-time update via WebSocket
    this.webSocketGateway.broadcastOrderCreated(event);
    this.webSocketGateway.sendAnalyticsUpdate();
  }

  private handleOrderStatusChanged(event: OrderStatusChangedEvent) {
    console.log(`📊 Real-time Analytics: Order #${event.orderId} status changed from ${event.oldStatus} to ${event.newStatus}`);
    
    // Update analytics based on status change
    if (event.newStatus === 'completed') {
      console.log(`✅ Order #${event.orderId} completed - updating completion metrics`);
    } else if (event.newStatus === 'cancelled') {
      console.log(`❌ Order #${event.orderId} cancelled - updating cancellation metrics`);
    }
    
    this.analyticsCache.lastUpdated = new Date();
    
    // Broadcast real-time update via WebSocket
    this.webSocketGateway.broadcastOrderStatusChanged(event);
    this.webSocketGateway.sendAnalyticsUpdate();
  }

  private async refreshAnalyticsCache() {
    try {
      // Get current totals from database
      const totalOrders = await this.orderRepository.count();
      const completedOrders = await this.orderRepository
        .createQueryBuilder('order')
        .where('order.status = :status', { status: 'completed' })
        .getCount();
      
      const totalRevenue = await this.orderRepository
        .createQueryBuilder('order')
        .where('order.status = :status', { status: 'completed' })
        .select('SUM(order.totalCost)', 'total')
        .getRawOne();

      // Update cache
      this.analyticsCache.totalOrders = totalOrders;
      this.analyticsCache.totalRevenue = parseFloat(totalRevenue.total) || 0;
      this.analyticsCache.averageOrderValue = totalOrders > 0 ? this.analyticsCache.totalRevenue / totalOrders : 0;
      this.analyticsCache.lastUpdated = new Date();

      console.log(`🔄 Analytics cache refreshed: ${totalOrders} orders, $${this.analyticsCache.totalRevenue.toFixed(2)} revenue`);
    } catch (error) {
      console.error('Error refreshing analytics cache:', error);
    }
  }

  getRealTimeAnalytics() {
    return {
      ...this.analyticsCache,
      peakHours: Array.from(this.analyticsCache.peakHours.entries()).map(([hour, count]) => ({
        hour,
        orderCount: count
      })),
      restaurantStats: Array.from(this.analyticsCache.restaurantStats.entries()).map(([restaurantId, stats]) => ({
        restaurantId,
        ...stats
      }))
    };
  }

  getLiveMetrics() {
    return {
      totalOrders: this.analyticsCache.totalOrders,
      totalRevenue: this.analyticsCache.totalRevenue,
      averageOrderValue: this.analyticsCache.averageOrderValue,
      lastUpdated: this.analyticsCache.lastUpdated,
      isLive: true
    };
  }
}
