import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order, OrderStatus } from '../../entities/order.entity';
import { OrderItem } from '../../entities/order-item.entity';
import { Dish } from '../../entities/dish.entity';
import { Delivery } from '../../entities/delivery.entity';
import { CreateOrderDto } from '../../common/dto/create-order.dto';
import { EventsService } from '../events/events.service';
import { OrderCreatedEvent, OrderStatusChangedEvent } from '../../common/interfaces/events.interface';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Dish)
    private dishRepository: Repository<Dish>,
    @InjectRepository(Delivery)
    private deliveryRepository: Repository<Delivery>,
    private dataSource: DataSource,
    private eventsService: EventsService,
  ) {}

  async createOrder(createOrderDto: CreateOrderDto): Promise<Order> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Calculate total cost and validate dishes
      let totalCost = 0;
      const orderItems: Array<{dishId: number, quantity: number, unitPrice: number, totalPrice: number}> = [];

      for (const item of createOrderDto.orderItems) {
        const dish = await queryRunner.manager.findOne(Dish, {
          where: { id: item.dishId, restaurantId: createOrderDto.restaurantId }
        });

        if (!dish) {
          throw new NotFoundException(`Dish with ID ${item.dishId} not found in restaurant ${createOrderDto.restaurantId}`);
        }

        if (dish.availabilityStatus !== 'available') {
          throw new NotFoundException(`Dish ${dish.name} is not available`);
        }

        const itemTotal = dish.price * item.quantity;
        totalCost += itemTotal;

        orderItems.push({
          dishId: item.dishId,
          quantity: item.quantity,
          unitPrice: dish.price,
          totalPrice: itemTotal
        });
      }

      // Create order
      const order = queryRunner.manager.create(Order, {
        restaurantId: createOrderDto.restaurantId,
        userId: createOrderDto.userId,
        totalCost,
        status: OrderStatus.PENDING
      });

      const savedOrder = await queryRunner.manager.save(order);

      // Create order items
      for (const item of orderItems) {
        const orderItem = queryRunner.manager.create(OrderItem, {
          orderId: savedOrder.id,
          dishId: item.dishId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        });
        await queryRunner.manager.save(orderItem);
      }

      // Create delivery if driver is assigned
      if (createOrderDto.assignedDriver) {
        const delivery = queryRunner.manager.create(Delivery, {
          orderId: savedOrder.id,
          assignedDriver: createOrderDto.assignedDriver,
          estimatedDeliveryDuration: 30
        });
        await queryRunner.manager.save(delivery);
      }

      await queryRunner.commitTransaction();

      // Publish event
      const orderCreatedEvent: OrderCreatedEvent = {
        orderId: savedOrder.id,
        restaurantId: savedOrder.restaurantId,
        userId: savedOrder.userId,
        totalCost: savedOrder.totalCost,
        orderTime: savedOrder.orderTime,
        status: savedOrder.status,
        assignedDriver: createOrderDto.assignedDriver
      };

      await this.eventsService.publishOrderCreated(orderCreatedEvent);

      return this.findOne(savedOrder.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['restaurant']
    });
  }

  async findOne(id: number): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['restaurant', 'orderItems', 'orderItems.dish', 'delivery']
    });

    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }

    return order;
  }

  async findActiveOrders(): Promise<Order[]> {
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
    
    return this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.restaurant', 'restaurant')
      .leftJoinAndSelect('order.orderItems', 'orderItems')
      .leftJoinAndSelect('orderItems.dish', 'dish')
      .leftJoinAndSelect('order.delivery', 'delivery')
      .where('order.status IN (:...statuses)', { 
        statuses: [OrderStatus.PENDING, OrderStatus.IN_PROGRESS] 
      })
      .andWhere('order.orderTime < :threshold', { threshold: thirtyMinutesAgo })
      .getMany();
  }

  async updateOrderStatus(id: number, status: OrderStatus): Promise<Order> {
    const order = await this.findOne(id);
    const oldStatus = order.status;

    order.status = status;
    const updatedOrder = await this.orderRepository.save(order);

    // Publish status change event
    const statusChangedEvent: OrderStatusChangedEvent = {
      orderId: order.id,
      restaurantId: order.restaurantId,
      userId: order.userId,
      oldStatus,
      newStatus: status,
      timestamp: new Date()
    };

    await this.eventsService.publishOrderStatusChanged(statusChangedEvent);

    return updatedOrder;
  }

  async getOrdersByRestaurant(restaurantId: number): Promise<Order[]> {
    return this.orderRepository.find({
      where: { restaurantId },
      relations: ['orderItems', 'orderItems.dish', 'delivery'],
      order: { orderTime: 'DESC' }
    });
  }

}
