import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventsService } from './events.service';
import { RedisTestService } from './redis-test.service';
import { RedisFallbackService } from './redis-fallback.service';

@Module({
  imports: [ConfigModule],
  providers: [EventsService, RedisTestService, RedisFallbackService],
  exports: [EventsService, RedisTestService, RedisFallbackService],
})
export class EventsModule {}
