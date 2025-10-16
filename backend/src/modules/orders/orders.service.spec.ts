import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order, OrderStatus } from '../../entities/order.entity';
import { OrderItem } from '../../entities/order-item.entity';
import { Dish, AvailabilityStatus } from '../../entities/dish.entity';
import { Delivery } from '../../entities/delivery.entity';
import { EventsService } from '../events/events.service';

describe('OrdersService', () => {
  let service: OrdersService;
  let orderRepository: Repository<Order>;
  let orderItemRepository: Repository<OrderItem>;
  let dishRepository: Repository<Dish>;
  let deliveryRepository: Repository<Delivery>;
  let eventsService: EventsService;
  let dataSource: DataSource;

  const mockOrder = {
    id: 1,
    restaurantId: 1,
    userId: 1,
    totalCost: 25.98,
    orderTime: new Date(),
    status: OrderStatus.PENDING,
    createdDate: new Date(),
    modifiedDate: new Date(),
  };

  const mockDish = {
    id: 1,
    restaurantId: 1,
    name: 'Test Pizza',
    category: 'Pizza',
    price: 12.99,
    popularityScore: 85,
    availabilityStatus: AvailabilityStatus.AVAILABLE,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: getRepositoryToken(Order),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            createQueryBuilder: jest.fn(() => ({
              leftJoinAndSelect: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              getMany: jest.fn(),
            })),
          },
        },
        {
          provide: getRepositoryToken(OrderItem),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Dish),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Delivery),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: EventsService,
          useValue: {
            publishOrderCreated: jest.fn(),
            publishOrderStatusChanged: jest.fn(),
          },
        },
        {
          provide: DataSource,
          useValue: {
            createQueryRunner: jest.fn(() => ({
              connect: jest.fn(),
              startTransaction: jest.fn(),
              commitTransaction: jest.fn(),
              rollbackTransaction: jest.fn(),
              release: jest.fn(),
              manager: {
                findOne: jest.fn(),
                create: jest.fn(),
                save: jest.fn(),
              },
            })),
          },
        },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    orderRepository = module.get<Repository<Order>>(getRepositoryToken(Order));
    orderItemRepository = module.get<Repository<OrderItem>>(getRepositoryToken(OrderItem));
    dishRepository = module.get<Repository<Dish>>(getRepositoryToken(Dish));
    deliveryRepository = module.get<Repository<Delivery>>(getRepositoryToken(Delivery));
    eventsService = module.get<EventsService>(EventsService);
    dataSource = module.get<DataSource>(DataSource);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('should return an order when found', async () => {
      jest.spyOn(orderRepository, 'findOne').mockResolvedValue(mockOrder as Order);

      const result = await service.findOne(1);

      expect(result).toEqual(mockOrder);
      expect(orderRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: ['restaurant', 'orderItems', 'orderItems.dish', 'delivery'],
      });
    });

    it('should throw NotFoundException when order not found', async () => {
      jest.spyOn(orderRepository, 'findOne').mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return an array of orders', async () => {
      const mockOrders = [mockOrder];
      jest.spyOn(orderRepository, 'find').mockResolvedValue(mockOrders as Order[]);

      const result = await service.findAll();

      expect(result).toEqual(mockOrders);
      expect(orderRepository.find).toHaveBeenCalledWith({
        relations: ['restaurant', 'orderItems', 'orderItems.dish', 'delivery'],
      });
    });
  });

  describe('findActiveOrders', () => {
    it('should return active orders older than 30 minutes', async () => {
      const mockActiveOrders = [mockOrder];
      const queryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue(mockActiveOrders),
      };

      jest.spyOn(orderRepository, 'createQueryBuilder').mockReturnValue(queryBuilder as any);

      const result = await service.findActiveOrders();

      expect(result).toEqual(mockActiveOrders);
      expect(queryBuilder.where).toHaveBeenCalledWith(
        'order.status IN (:...statuses)',
        { statuses: [OrderStatus.PENDING, OrderStatus.IN_PROGRESS] }
      );
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status and publish event', async () => {
      const updatedOrder = { ...mockOrder, status: OrderStatus.COMPLETED };
      
      jest.spyOn(service, 'findOne').mockResolvedValue(mockOrder as Order);
      jest.spyOn(orderRepository, 'save').mockResolvedValue(updatedOrder as Order);
      jest.spyOn(eventsService, 'publishOrderStatusChanged').mockResolvedValue();

      const result = await service.updateOrderStatus(1, OrderStatus.COMPLETED);

      expect(result.status).toBe(OrderStatus.COMPLETED);
      expect(eventsService.publishOrderStatusChanged).toHaveBeenCalledWith({
        orderId: 1,
        restaurantId: 1,
        userId: 1,
        oldStatus: OrderStatus.PENDING,
        newStatus: OrderStatus.COMPLETED,
        timestamp: expect.any(Date),
      });
    });
  });
});
