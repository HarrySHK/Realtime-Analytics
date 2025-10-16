import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsService } from './analytics.service';
import { Dish } from '../../entities/dish.entity';
import { Order, OrderStatus } from '../../entities/order.entity';
import { Delivery, DeliveryStatus } from '../../entities/delivery.entity';
import { OrderItem } from '../../entities/order-item.entity';
import { TimeWindow } from '../../common/dto/analytics.dto';

describe('AnalyticsService', () => {
  let service: AnalyticsService;
  let dishRepository: Repository<Dish>;
  let orderRepository: Repository<Order>;
  let deliveryRepository: Repository<Delivery>;
  let orderItemRepository: Repository<OrderItem>;

  const mockPopularDishes = [
    {
      dish_id: 1,
      dish_name: 'Margherita Pizza',
      dish_category: 'Pizza',
      dish_price: 12.99,
      dish_popularityScore: 95,
      totalSold: 50,
      orderCount: 45,
    },
    {
      dish_id: 2,
      dish_name: 'Pepperoni Pizza',
      dish_category: 'Pizza',
      dish_price: 14.99,
      dish_popularityScore: 92,
      totalSold: 40,
      orderCount: 35,
    },
  ];

  const mockDeliveryStats = {
    averageDeliveryTime: 25.5,
    totalDeliveries: 100,
    minDeliveryTime: 15,
    maxDeliveryTime: 45,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnalyticsService,
        {
          provide: getRepositoryToken(Dish),
          useValue: {
            createQueryBuilder: jest.fn(() => ({
              leftJoin: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              select: jest.fn().mockReturnThis(),
              groupBy: jest.fn().mockReturnThis(),
              orderBy: jest.fn().mockReturnThis(),
              addOrderBy: jest.fn().mockReturnThis(),
              limit: jest.fn().mockReturnThis(),
              getRawMany: jest.fn().mockResolvedValue(mockPopularDishes),
            })),
          },
        },
        {
          provide: getRepositoryToken(Order),
          useValue: {
            count: jest.fn().mockResolvedValue(100),
            createQueryBuilder: jest.fn(() => ({
              leftJoin: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              select: jest.fn().mockReturnThis(),
              groupBy: jest.fn().mockReturnThis(),
              orderBy: jest.fn().mockReturnThis(),
              getRawMany: jest.fn().mockResolvedValue([
                { hour: 12, orderCount: 25, averageOrderValue: 18.50 },
                { hour: 19, orderCount: 30, averageOrderValue: 22.75 },
              ]),
              getRawOne: jest.fn().mockResolvedValue({ average: 20.25 }),
            })),
          },
        },
        {
          provide: getRepositoryToken(Delivery),
          useValue: {
            count: jest.fn().mockResolvedValue(80),
            createQueryBuilder: jest.fn(() => ({
              leftJoin: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              andWhere: jest.fn().mockReturnThis(),
              select: jest.fn().mockReturnThis(),
              getRawOne: jest.fn().mockResolvedValue(mockDeliveryStats),
            })),
          },
        },
        {
          provide: getRepositoryToken(OrderItem),
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<AnalyticsService>(AnalyticsService);
    dishRepository = module.get<Repository<Dish>>(getRepositoryToken(Dish));
    orderRepository = module.get<Repository<Order>>(getRepositoryToken(Order));
    deliveryRepository = module.get<Repository<Delivery>>(getRepositoryToken(Delivery));
    orderItemRepository = module.get<Repository<OrderItem>>(getRepositoryToken(OrderItem));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getPopularDishes', () => {
    it('should return popular dishes for a restaurant', async () => {
      const result = await service.getPopularDishes(1, 5);

      expect(result).toEqual(mockPopularDishes);
      expect(dishRepository.createQueryBuilder).toHaveBeenCalled();
    });

    it('should handle empty results', async () => {
      jest.spyOn(dishRepository, 'createQueryBuilder').mockReturnValue({
        leftJoin: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue([]),
      } as any);

      const result = await service.getPopularDishes(1, 5);

      expect(result).toEqual([]);
    });
  });

  describe('getAverageDeliveryTimes', () => {
    it('should return average delivery times for daily window', async () => {
      const dto = { timeWindow: TimeWindow.DAILY };
      const result = await service.getAverageDeliveryTimes(dto);

      expect(result).toHaveProperty('timeWindow', TimeWindow.DAILY);
      expect(result).toHaveProperty('averageDeliveryTime');
      expect(result).toHaveProperty('totalDeliveries');
    });

    it('should handle custom date range', async () => {
      const dto = {
        timeWindow: TimeWindow.WEEKLY,
        startDate: '2024-01-01',
        endDate: '2024-01-07',
      };
      
      const result = await service.getAverageDeliveryTimes(dto);

      expect(result).toHaveProperty('timeWindow', TimeWindow.WEEKLY);
      expect(result).toHaveProperty('startDate');
      expect(result).toHaveProperty('endDate');
    });
  });

  describe('getPeakOrderingTimes', () => {
    it('should return peak ordering times', async () => {
      const result = await service.getPeakOrderingTimes();

      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBeGreaterThan(0);
    });

    it('should filter by restaurant when provided', async () => {
      const result = await service.getPeakOrderingTimes(1);

      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('getRestaurantAnalytics', () => {
    it('should return comprehensive restaurant analytics', async () => {
      const result = await service.getRestaurantAnalytics(1);

      expect(result).toHaveProperty('restaurantId', 1);
      expect(result).toHaveProperty('totalOrders');
      expect(result).toHaveProperty('completedOrders');
      expect(result).toHaveProperty('completionRate');
      expect(result).toHaveProperty('averageOrderValue');
      expect(result).toHaveProperty('popularDishes');
      expect(result).toHaveProperty('peakHours');
    });
  });

  describe('getSystemWideAnalytics', () => {
    it('should return system-wide analytics', async () => {
      const result = await service.getSystemWideAnalytics();

      expect(result).toHaveProperty('totalOrders');
      expect(result).toHaveProperty('totalDeliveries');
      expect(result).toHaveProperty('averageDeliveryTime');
      expect(result).toHaveProperty('peakHours');
      expect(result).toHaveProperty('topRestaurants');
    });
  });
});
