import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisFallbackService {
  private redis: Redis | null = null;
  private isConnected = false;

  constructor(private configService: ConfigService) {
    this.initializeRedis();
  }

  private async initializeRedis() {
    try {
      this.redis = new Redis({
        host: this.configService.get('REDIS_HOST', 'localhost'),
        port: this.configService.get('REDIS_PORT', 6379),
        maxRetriesPerRequest: 3,
        lazyConnect: true,
      });

      // Test connection
      await this.redis.ping();
      this.isConnected = true;
      console.log('✅ Redis connected successfully');
    } catch (error) {
      console.warn('⚠️ Redis not available, using fallback mode');
      this.isConnected = false;
      this.redis = null;
    }
  }

  async isRedisAvailable(): Promise<boolean> {
    if (!this.redis) return false;
    
    try {
      await this.redis.ping();
      return true;
    } catch (error) {
      return false;
    }
  }

  async publishEvent(stream: string, event: Record<string, string>): Promise<boolean> {
    if (!this.isConnected || !this.redis) {
      console.log(`📝 Event logged (Redis unavailable): ${stream}`, event);
      return false;
    }

    try {
      const fields = Object.entries(event).flat();
      await this.redis.xadd(stream, '*', ...fields);
      console.log(`📤 Event published to ${stream}:`, event);
      return true;
    } catch (error) {
      console.error(`❌ Failed to publish event to ${stream}:`, error);
      return false;
    }
  }

  async createConsumerGroup(stream: string, group: string): Promise<boolean> {
    if (!this.isConnected || !this.redis) {
      console.log(`📝 Consumer group creation skipped (Redis unavailable): ${stream}:${group}`);
      return false;
    }

    try {
      await this.redis.xgroup('CREATE', stream, group, '0', 'MKSTREAM');
      console.log(`✅ Consumer group created: ${stream}:${group}`);
      return true;
    } catch (error) {
      console.log(`ℹ️ Consumer group might already exist: ${stream}:${group}`);
      return true; // Group might already exist
    }
  }

  async subscribeToStream(
    stream: string, 
    group: string, 
    consumer: string,
    callback: (data: any) => void
  ): Promise<boolean> {
    if (!this.isConnected || !this.redis) {
      console.log(`📝 Stream subscription skipped (Redis unavailable): ${stream}`);
      return false;
    }

    try {
      const result = await this.redis.xreadgroup(
        'GROUP', group, consumer,
        'COUNT', '1',
        'BLOCK', '1000',
        'STREAMS', stream, '>'
      );

      if (result && result.length > 0) {
        const streamData = result[0];
        const messages = (streamData as any)[1];
        
        for (const message of messages) {
          const [, fields] = message;
          const eventData = {};
          for (let i = 0; i < fields.length; i += 2) {
            eventData[fields[i]] = fields[i + 1];
          }
          callback(eventData);
        }
      }
      return true;
    } catch (error) {
      console.error(`❌ Stream subscription failed for ${stream}:`, error);
      return false;
    }
  }
}
