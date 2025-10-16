import { Controller, Get, Query, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { RealTimeAnalyticsService } from './real-time-analytics.service';
import { RedisTestService } from '../events/redis-test.service';
import { DeliveryTimeAnalyticsDto, TimeWindow } from '../../common/dto/analytics.dto';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(
    private readonly analyticsService: AnalyticsService,
    private readonly realTimeAnalyticsService: RealTimeAnalyticsService,
    private readonly redisTestService: RedisTestService,
  ) {}

  @Get('popular-dishes/:restaurantId')
  @ApiOperation({ summary: 'Get top 5 popular dishes for a restaurant' })
  @ApiParam({ name: 'restaurantId', description: 'Restaurant ID' })
  @ApiQuery({ name: 'limit', required: false, description: 'Number of dishes to return', type: Number })
  @ApiResponse({ status: 200, description: 'Popular dishes retrieved successfully' })
  async getPopularDishes(
    @Param('restaurantId', ParseIntPipe) restaurantId: number,
    @Query('limit') limit?: number
  ) {
    return this.analyticsService.getPopularDishes(restaurantId, limit || 5);
  }

  @Get('delivery-times')
  @ApiOperation({ summary: 'Get average delivery times for different periods' })
  @ApiQuery({ name: 'timeWindow', enum: TimeWindow, required: false, description: 'Time window for analysis' })
  @ApiQuery({ name: 'startDate', required: false, description: 'Start date (YYYY-MM-DD)' })
  @ApiQuery({ name: 'endDate', required: false, description: 'End date (YYYY-MM-DD)' })
  @ApiResponse({ status: 200, description: 'Delivery times retrieved successfully' })
  async getAverageDeliveryTimes(@Query() dto: DeliveryTimeAnalyticsDto) {
    return this.analyticsService.getAverageDeliveryTimes(dto);
  }

  @Get('peak-ordering-times')
  @ApiOperation({ summary: 'Get peak ordering times analysis' })
  @ApiQuery({ name: 'restaurantId', required: false, description: 'Restaurant ID for specific analysis' })
  @ApiResponse({ status: 200, description: 'Peak ordering times retrieved successfully' })
  async getPeakOrderingTimes(@Query('restaurantId') restaurantId?: number) {
    return this.analyticsService.getPeakOrderingTimes(restaurantId);
  }

  @Get('restaurant/:restaurantId')
  @ApiOperation({ summary: 'Get comprehensive analytics for a specific restaurant' })
  @ApiParam({ name: 'restaurantId', description: 'Restaurant ID' })
  @ApiResponse({ status: 200, description: 'Restaurant analytics retrieved successfully' })
  async getRestaurantAnalytics(@Param('restaurantId', ParseIntPipe) restaurantId: number) {
    return this.analyticsService.getRestaurantAnalytics(restaurantId);
  }

  @Get('system-wide')
  @ApiOperation({ summary: 'Get system-wide analytics' })
  @ApiResponse({ status: 200, description: 'System-wide analytics retrieved successfully' })
  async getSystemWideAnalytics() {
    return this.analyticsService.getSystemWideAnalytics();
  }

  @Get('real-time')
  @ApiOperation({ summary: 'Get real-time analytics with live updates' })
  @ApiResponse({ status: 200, description: 'Real-time analytics retrieved successfully' })
  async getRealTimeAnalytics() {
    return this.realTimeAnalyticsService.getRealTimeAnalytics();
  }

  @Get('live-metrics')
  @ApiOperation({ summary: 'Get live metrics for dashboard' })
  @ApiResponse({ status: 200, description: 'Live metrics retrieved successfully' })
  async getLiveMetrics() {
    return this.realTimeAnalyticsService.getLiveMetrics();
  }

  @Get('test-redis')
  @ApiOperation({ summary: 'Test Redis connection and streams' })
  @ApiResponse({ status: 200, description: 'Redis test results' })
  async testRedis() {
    await this.redisTestService.runAllTests();
    return { message: 'Redis tests completed, check console for results' };
  }
}
