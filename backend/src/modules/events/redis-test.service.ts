import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisTestService {
  private redis: Redis;

  constructor(private configService: ConfigService) {
    this.redis = new Redis({
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', 6379),
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.redis.ping();
      console.log('✅ Redis connection successful');
      return true;
    } catch (error) {
      console.error('❌ Redis connection failed:', error.message);
      return false;
    }
  }

  async testStreams(): Promise<void> {
    try {
      // Test basic stream operations
      const testStream = 'test:stream';
      
      // Add a test message
      await this.redis.xadd(testStream, '*', 'test', 'value');
      console.log('✅ Redis stream write successful');
      
      // Read the message
      const result = await this.redis.xread('STREAMS', testStream, '0');
      console.log('✅ Redis stream read successful:', result);
      
      // Clean up
      await this.redis.del(testStream);
      console.log('✅ Redis stream cleanup successful');
      
    } catch (error) {
      console.error('❌ Redis streams test failed:', error.message);
    }
  }

  async testConsumerGroups(): Promise<void> {
    try {
      const testStream = 'test:consumer:stream';
      
      // Create a test stream with a message
      await this.redis.xadd(testStream, '*', 'test', 'value');
      
      // Create consumer group
      await this.redis.xgroup('CREATE', testStream, 'test-group', '0', 'MKSTREAM');
      console.log('✅ Consumer group creation successful');
      
      // Test reading from consumer group
      const result = await this.redis.xreadgroup(
        'GROUP', 'test-group', 'test-consumer',
        'COUNT', '1',
        'STREAMS', testStream, '>'
      );
      console.log('✅ Consumer group read successful:', result);
      
      // Clean up
      await this.redis.del(testStream);
      console.log('✅ Consumer group cleanup successful');
      
    } catch (error) {
      console.error('❌ Consumer group test failed:', error.message);
    }
  }

  async runAllTests(): Promise<void> {
    console.log('🧪 Running Redis tests...');
    
    const connectionOk = await this.testConnection();
    if (!connectionOk) {
      console.log('❌ Redis connection failed, skipping stream tests');
      return;
    }
    
    await this.testStreams();
    await this.testConsumerGroups();
    
    console.log('✅ All Redis tests completed');
  }
}
