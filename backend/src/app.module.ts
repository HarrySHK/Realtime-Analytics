import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RestaurantsModule } from './modules/restaurants/restaurants.module';
import { DishesModule } from './modules/dishes/dishes.module';
import { OrdersModule } from './modules/orders/orders.module';
import { DeliveriesModule } from './modules/deliveries/deliveries.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { EventsModule } from './modules/events/events.module';
import { WebSocketModule } from './modules/websocket/websocket.module';
import { Restaurant } from './entities/restaurant.entity';
import { Dish } from './entities/dish.entity';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Delivery } from './entities/delivery.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get('DB_HOST', 'localhost'),
        port: configService.get('DB_PORT', 3306),
        username: configService.get('DB_USERNAME', 'fooduser'),
        password: configService.get('DB_PASSWORD', 'foodpassword'),
        database: configService.get('DB_DATABASE', 'food_delivery_analytics'),
        entities: [Restaurant, Dish, Order, OrderItem, Delivery],
        synchronize: false, // Disable auto-sync to prevent conflicts with manual indexes
        logging: configService.get('NODE_ENV') === 'development',
        migrationsRun: false, // We'll handle migrations manually
      }),
      inject: [ConfigService],
    }),
    RestaurantsModule,
    DishesModule,
    OrdersModule,
            DeliveriesModule,
            AnalyticsModule,
            EventsModule,
            WebSocketModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}