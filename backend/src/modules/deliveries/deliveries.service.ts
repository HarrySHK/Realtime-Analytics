import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Delivery, DeliveryStatus } from '../../entities/delivery.entity';
import { Order, OrderStatus } from '../../entities/order.entity';
import { EventsService } from '../events/events.service';
import { DeliveryAssignedEvent, DeliveryCompletedEvent } from '../../common/interfaces/events.interface';

@Injectable()
export class DeliveriesService {
  constructor(
    @InjectRepository(Delivery)
    private deliveryRepository: Repository<Delivery>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private eventsService: EventsService,
  ) {}

  async findAll(): Promise<Delivery[]> {
    return this.deliveryRepository.find({
      relations: ['order', 'order.restaurant']
    });
  }

  async findOne(id: number): Promise<Delivery> {
    const delivery = await this.deliveryRepository.findOne({
      where: { id },
      relations: ['order', 'order.restaurant']
    });

    if (!delivery) {
      throw new NotFoundException(`Delivery with ID ${id} not found`);
    }

    return delivery;
  }

  async create(deliveryData: Partial<Delivery>): Promise<Delivery> {
    const delivery = this.deliveryRepository.create(deliveryData);
    const savedDelivery = await this.deliveryRepository.save(delivery);

    // Publish delivery assigned event
    const deliveryAssignedEvent: DeliveryAssignedEvent = {
      orderId: savedDelivery.orderId,
      deliveryId: savedDelivery.id,
      assignedDriver: savedDelivery.assignedDriver,
      estimatedDeliveryDuration: savedDelivery.estimatedDeliveryDuration
    };

    await this.eventsService.publishDeliveryAssigned(deliveryAssignedEvent);

    return savedDelivery;
  }

  async updateStatus(id: number, status: DeliveryStatus): Promise<Delivery> {
    const delivery = await this.findOne(id);
    const oldStatus = delivery.status;
    delivery.status = status;

    // If delivered, set delivery time and update order status
    if (status === DeliveryStatus.DELIVERED) {
      delivery.actualDeliveryTime = new Date();
      
      // Update order status to completed
      const order = await this.orderRepository.findOne({
        where: { id: delivery.orderId }
      });
      
      if (order) {
        order.status = OrderStatus.COMPLETED;
        await this.orderRepository.save(order);
      }

      // Publish delivery completed event
      const deliveryCompletedEvent: DeliveryCompletedEvent = {
        orderId: delivery.orderId,
        deliveryId: delivery.id,
        actualDeliveryTime: delivery.actualDeliveryTime,
        estimatedDeliveryDuration: delivery.estimatedDeliveryDuration
      };

      await this.eventsService.publishDeliveryCompleted(deliveryCompletedEvent);
    }

    return this.deliveryRepository.save(delivery);
  }

  async getDeliveriesByDriver(driverName: string): Promise<Delivery[]> {
    return this.deliveryRepository.find({
      where: { assignedDriver: driverName },
      relations: ['order', 'order.restaurant']
    });
  }

  async getActiveDeliveries(): Promise<Delivery[]> {
    return this.deliveryRepository.find({
      where: [
        { status: DeliveryStatus.ASSIGNED },
        { status: DeliveryStatus.PICKED_UP },
        { status: DeliveryStatus.IN_TRANSIT }
      ],
      relations: ['order', 'order.restaurant']
    });
  }

  async getDeliveryStats(): Promise<any> {
    const [
      totalDeliveries,
      completedDeliveries,
      activeDeliveries,
      averageDeliveryTime
    ] = await Promise.all([
      this.deliveryRepository.count(),
      this.deliveryRepository.count({ where: { status: DeliveryStatus.DELIVERED } }),
      this.deliveryRepository.count({
        where: [
          { status: DeliveryStatus.ASSIGNED },
          { status: DeliveryStatus.PICKED_UP },
          { status: DeliveryStatus.IN_TRANSIT }
        ]
      }),
      this.deliveryRepository
        .createQueryBuilder('delivery')
        .leftJoin('delivery.order', 'order')
        .where('delivery.status = :status', { status: DeliveryStatus.DELIVERED })
        .select('AVG(TIMESTAMPDIFF(MINUTE, order.orderTime, delivery.deliveryTime))', 'average')
        .getRawOne()
    ]);

    return {
      totalDeliveries,
      completedDeliveries,
      activeDeliveries,
      completionRate: totalDeliveries > 0 ? (completedDeliveries / totalDeliveries) * 100 : 0,
      averageDeliveryTime: parseFloat(averageDeliveryTime.average) || 0
    };
  }
}
