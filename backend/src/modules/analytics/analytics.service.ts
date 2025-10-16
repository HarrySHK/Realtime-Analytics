import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Dish } from '../../entities/dish.entity';
import { Order, OrderStatus } from '../../entities/order.entity';
import { Delivery, DeliveryStatus } from '../../entities/delivery.entity';
import { OrderItem } from '../../entities/order-item.entity';
import { DeliveryTimeAnalyticsDto, PopularDishesDto, TimeWindow } from '../../common/dto/analytics.dto';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Dish)
    private dishRepository: Repository<Dish>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Delivery)
    private deliveryRepository: Repository<Delivery>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
  ) {}

  async getPopularDishes(restaurantId: number, limit: number = 5): Promise<any[]> {
    const query = this.dishRepository
      .createQueryBuilder('dish')
      .leftJoin('dish.orderItems', 'orderItem')
      .leftJoin('orderItem.order', 'order')
      .where('dish.restaurantId = :restaurantId', { restaurantId })
      .andWhere('dish.availabilityStatus = :status', { status: 'available' })
      .andWhere('order.status = :orderStatus', { orderStatus: OrderStatus.COMPLETED })
      .select([
        'dish.id',
        'dish.name',
        'dish.category',
        'dish.price',
        'dish.popularityScore',
        'SUM(orderItem.quantity) as totalSold',
        'COUNT(DISTINCT order.id) as orderCount'
      ])
      .groupBy('dish.id')
      .orderBy('dish.popularityScore', 'DESC')
      .addOrderBy('totalSold', 'DESC')
      .limit(limit);

    return query.getRawMany();
  }

  async getAverageDeliveryTimes(dto: DeliveryTimeAnalyticsDto): Promise<any> {
    let startDate: Date;
    let endDate: Date = new Date();

    // Calculate date range based on time window
    switch (dto.timeWindow) {
      case TimeWindow.DAILY:
        startDate = new Date();
        startDate.setHours(0, 0, 0, 0);
        break;
      case TimeWindow.WEEKLY:
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
        break;
      case TimeWindow.MONTHLY:
        startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      default:
        startDate = new Date();
        startDate.setHours(0, 0, 0, 0);
    }

    // Use custom date range if provided
    if (dto.startDate) {
      startDate = new Date(dto.startDate);
    }
    if (dto.endDate) {
      endDate = new Date(dto.endDate);
    }

    const deliveries = await this.deliveryRepository
      .createQueryBuilder('delivery')
      .leftJoin('delivery.order', 'order')
      .where('delivery.status = :status', { status: DeliveryStatus.DELIVERED })
      .andWhere('delivery.actualDeliveryTime BETWEEN :startDate AND :endDate', {
        startDate,
        endDate
      })
      .select([
        'AVG(TIMESTAMPDIFF(MINUTE, order.orderTime, delivery.actualDeliveryTime)) as averageDeliveryTime',
        'COUNT(*) as totalDeliveries',
        'MIN(TIMESTAMPDIFF(MINUTE, order.orderTime, delivery.actualDeliveryTime)) as minDeliveryTime',
        'MAX(TIMESTAMPDIFF(MINUTE, order.orderTime, delivery.actualDeliveryTime)) as maxDeliveryTime'
      ])
      .getRawOne();

    return {
      timeWindow: dto.timeWindow,
      startDate,
      endDate,
      averageDeliveryTime: parseFloat(deliveries.averageDeliveryTime) || 0,
      totalDeliveries: parseInt(deliveries.totalDeliveries) || 0,
      minDeliveryTime: parseInt(deliveries.minDeliveryTime) || 0,
      maxDeliveryTime: parseInt(deliveries.maxDeliveryTime) || 0
    };
  }

  async getPeakOrderingTimes(restaurantId?: number): Promise<any[]> {
    const query = this.orderRepository
      .createQueryBuilder('order')
      .where('order.status = :status', { status: OrderStatus.COMPLETED })
      .select([
        'HOUR(order.orderTime) as hour',
        'COUNT(*) as orderCount',
        'AVG(order.totalCost) as averageOrderValue'
      ])
      .groupBy('HOUR(order.orderTime)')
      .orderBy('orderCount', 'DESC');

    if (restaurantId) {
      query.andWhere('order.restaurantId = :restaurantId', { restaurantId });
    }

    return query.getRawMany();
  }

  async getRestaurantAnalytics(restaurantId: number): Promise<any> {
    const [
      totalOrders,
      completedOrders,
      averageOrderValue,
      popularDishes,
      peakHours
    ] = await Promise.all([
      this.orderRepository.count({ where: { restaurantId } }),
      this.orderRepository.count({ 
        where: { restaurantId, status: OrderStatus.COMPLETED } 
      }),
      this.orderRepository
        .createQueryBuilder('order')
        .where('order.restaurantId = :restaurantId', { restaurantId })
        .andWhere('order.status = :status', { status: OrderStatus.COMPLETED })
        .select('AVG(order.totalCost)', 'average')
        .getRawOne(),
      this.getPopularDishes(restaurantId, 5),
      this.getPeakOrderingTimes(restaurantId)
    ]);

    return {
      restaurantId,
      totalOrders,
      completedOrders,
      completionRate: totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0,
      averageOrderValue: parseFloat(averageOrderValue.average) || 0,
      popularDishes,
      peakHours: peakHours.slice(0, 3) // Top 3 peak hours
    };
  }

  async getAllTimeDeliveryStats(): Promise<any> {
    const deliveries = await this.deliveryRepository
      .createQueryBuilder('delivery')
      .leftJoin('delivery.order', 'order')
      .where('delivery.status = :status', { status: DeliveryStatus.DELIVERED })
      .andWhere('delivery.actualDeliveryTime IS NOT NULL')
      .select([
        'AVG(TIMESTAMPDIFF(MINUTE, order.orderTime, delivery.actualDeliveryTime)) as averageDeliveryTime',
        'COUNT(*) as totalDeliveries',
        'MIN(TIMESTAMPDIFF(MINUTE, order.orderTime, delivery.actualDeliveryTime)) as minDeliveryTime',
        'MAX(TIMESTAMPDIFF(MINUTE, order.orderTime, delivery.actualDeliveryTime)) as maxDeliveryTime'
      ])
      .getRawOne();

    return {
      averageDeliveryTime: parseFloat(deliveries.averageDeliveryTime) || 0,
      totalDeliveries: parseInt(deliveries.totalDeliveries) || 0,
      minDeliveryTime: parseInt(deliveries.minDeliveryTime) || 0,
      maxDeliveryTime: parseInt(deliveries.maxDeliveryTime) || 0
    };
  }

  async getSystemWideAnalytics(): Promise<any> {
    const [
      totalOrders,
      totalDeliveries,
      averageDeliveryTime,
      peakHours,
      restaurantStats
    ] = await Promise.all([
      this.orderRepository.count(),
      this.deliveryRepository.count({ 
        where: { status: DeliveryStatus.DELIVERED } 
      }),
      this.getAllTimeDeliveryStats(),
      this.getPeakOrderingTimes(),
      this.orderRepository
        .createQueryBuilder('order')
        .leftJoin('order.restaurant', 'restaurant')
        .select([
          'restaurant.id',
          'restaurant.name',
          'COUNT(order.id) as orderCount',
          'AVG(order.totalCost) as averageOrderValue'
        ])
        .groupBy('restaurant.id')
        .orderBy('orderCount', 'DESC')
        .getRawMany()
    ]);

    return {
      totalOrders,
      totalDeliveries: averageDeliveryTime.totalDeliveries,
      averageDeliveryTime: averageDeliveryTime.averageDeliveryTime,
      peakHours: peakHours.slice(0, 5), // Top 5 peak hours
      topRestaurants: restaurantStats.slice(0, 10) // Top 10 restaurants
    };
  }
}
