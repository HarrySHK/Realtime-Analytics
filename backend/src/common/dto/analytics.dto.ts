import { IsOptional, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum TimeWindow {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly'
}

export class DeliveryTimeAnalyticsDto {
  @ApiProperty({ description: 'Time window for analysis', enum: TimeWindow, required: false })
  @IsOptional()
  @IsEnum(TimeWindow)
  timeWindow?: TimeWindow = TimeWindow.DAILY;

  @ApiProperty({ description: 'Start date for analysis', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ description: 'End date for analysis', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}

export class PopularDishesDto {
  @ApiProperty({ description: 'Restaurant ID' })
  restaurantId: number;

  @ApiProperty({ description: 'Number of top dishes to return', required: false })
  @IsOptional()
  limit?: number = 5;
}
