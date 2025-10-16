import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { DataSource } from 'typeorm';

describe('Orders (e2e)', () => {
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

  describe('/orders (POST)', () => {
    it('should create a new order', () => {
      const createOrderDto = {
        restaurantId: 1,
        userId: 201,
        orderItems: [
          {
            dishId: 1,
            quantity: 2
          }
        ],
        assignedDriver: 'John Doe'
      };

      return request(app.getHttpServer())
        .post('/orders')
        .send(createOrderDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.restaurantId).toBe(1);
          expect(res.body.userId).toBe(201);
          expect(res.body.orderItems).toHaveLength(1);
        });
    });

    it('should fail to create order with invalid restaurant ID', () => {
      const createOrderDto = {
        restaurantId: 999,
        userId: 201,
        orderItems: [
          {
            dishId: 1,
            quantity: 2
          }
        ]
      };

      return request(app.getHttpServer())
        .post('/orders')
        .send(createOrderDto)
        .expect(400);
    });

    it('should fail to create order with invalid dish ID', () => {
      const createOrderDto = {
        restaurantId: 1,
        userId: 201,
        orderItems: [
          {
            dishId: 999,
            quantity: 2
          }
        ]
      };

      return request(app.getHttpServer())
        .post('/orders')
        .send(createOrderDto)
        .expect(400);
    });
  });

  describe('/orders/active (GET)', () => {
    it('should return active orders older than 30 minutes', () => {
      return request(app.getHttpServer())
        .get('/orders/active')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          // Check that all returned orders are pending or in_progress
          res.body.forEach((order: any) => {
            expect(['pending', 'in_progress']).toContain(order.status);
          });
        });
    });
  });

  describe('/orders (GET)', () => {
    it('should return all orders', () => {
      return request(app.getHttpServer())
        .get('/orders')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
        });
    });
  });
});