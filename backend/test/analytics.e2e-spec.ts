import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('Analytics (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    dataSource = moduleFixture.get<DataSource>(DataSource);
    
    await app.init();
  });

  afterAll(async () => {
    await dataSource.destroy();
    await app.close();
  });

  describe('/analytics/system-wide (GET)', () => {
    it('should return system-wide analytics', () => {
      return request(app.getHttpServer())
        .get('/analytics/system-wide')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('totalOrders');
          expect(res.body).toHaveProperty('totalDeliveries');
          expect(res.body).toHaveProperty('averageDeliveryTime');
          expect(res.body).toHaveProperty('peakHours');
          expect(res.body).toHaveProperty('topRestaurants');
          
          expect(typeof res.body.totalOrders).toBe('number');
          expect(typeof res.body.totalDeliveries).toBe('number');
          expect(typeof res.body.averageDeliveryTime).toBe('number');
          expect(Array.isArray(res.body.peakHours)).toBe(true);
          expect(Array.isArray(res.body.topRestaurants)).toBe(true);
        });
    });
  });

  describe('/analytics/popular-dishes/:restaurantId (GET)', () => {
    it('should return popular dishes for a restaurant', () => {
      return request(app.getHttpServer())
        .get('/analytics/popular-dishes/1')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          res.body.forEach((dish: any) => {
            expect(dish).toHaveProperty('dish_id');
            expect(dish).toHaveProperty('dish_name');
            expect(dish).toHaveProperty('dish_category');
            expect(dish).toHaveProperty('dish_price');
            expect(dish).toHaveProperty('totalSold');
          });
        });
    });

    it('should return empty array for non-existent restaurant', () => {
      return request(app.getHttpServer())
        .get('/analytics/popular-dishes/999')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBe(0);
        });
    });
  });

  describe('/analytics/delivery-times (GET)', () => {
    it('should return delivery time analytics', () => {
      return request(app.getHttpServer())
        .get('/analytics/delivery-times')
        .query({ timeWindow: 'daily' })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('timeWindow');
          expect(res.body).toHaveProperty('startDate');
          expect(res.body).toHaveProperty('endDate');
          expect(res.body).toHaveProperty('averageDeliveryTime');
          expect(res.body).toHaveProperty('totalDeliveries');
          expect(res.body).toHaveProperty('minDeliveryTime');
          expect(res.body).toHaveProperty('maxDeliveryTime');
        });
    });
  });

  describe('/analytics/peak-ordering-times (GET)', () => {
    it('should return peak ordering times', () => {
      return request(app.getHttpServer())
        .get('/analytics/peak-ordering-times')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          res.body.forEach((peak: any) => {
            expect(peak).toHaveProperty('hour');
            expect(peak).toHaveProperty('orderCount');
            expect(peak).toHaveProperty('averageOrderValue');
          });
        });
    });

    it('should return peak ordering times for specific restaurant', () => {
      return request(app.getHttpServer())
        .get('/analytics/peak-ordering-times')
        .query({ restaurantId: 1 })
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });
  });
});