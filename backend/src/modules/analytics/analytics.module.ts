import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { RealTimeAnalyticsService } from './real-time-analytics.service';
import { Dish } from '../../entities/dish.entity';
import { Order } from '../../entities/order.entity';
import { Delivery } from '../../entities/delivery.entity';
import { OrderItem } from '../../entities/order-item.entity';
import { EventsModule } from '../events/events.module';
import { WebSocketModule } from '../websocket/websocket.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Dish, Order, Delivery, OrderItem]),
    EventsModule,
    forwardRef(() => WebSocketModule)
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService, RealTimeAnalyticsService],
  exports: [AnalyticsService, RealTimeAnalyticsService],
})
export class AnalyticsModule {}
