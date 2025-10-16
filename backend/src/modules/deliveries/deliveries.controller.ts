import { Controller, Get, Post, Body, Patch, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { DeliveriesService } from './deliveries.service';
import { Delivery, DeliveryStatus } from '../../entities/delivery.entity';

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new delivery' })
  @ApiResponse({ status: 201, description: 'Delivery created successfully' })
  async create(@Body() deliveryData: Partial<Delivery>) {
    return this.deliveriesService.create(deliveryData);
  }

  @Get()
  @ApiOperation({ summary: 'Get all deliveries' })
  @ApiResponse({ status: 200, description: 'Deliveries retrieved successfully' })
  async findAll() {
    return this.deliveriesService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Get all active deliveries' })
  @ApiResponse({ status: 200, description: 'Active deliveries retrieved successfully' })
  async getActiveDeliveries() {
    return this.deliveriesService.getActiveDeliveries();
  }

  @Get('driver/:driverName')
  @ApiOperation({ summary: 'Get deliveries by driver' })
  @ApiParam({ name: 'driverName', description: 'Driver name' })
  @ApiResponse({ status: 200, description: 'Driver deliveries retrieved successfully' })
  async getDeliveriesByDriver(@Param('driverName') driverName: string) {
    return this.deliveriesService.getDeliveriesByDriver(driverName);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get delivery statistics' })
  @ApiResponse({ status: 200, description: 'Delivery statistics retrieved successfully' })
  async getDeliveryStats() {
    return this.deliveriesService.getDeliveryStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get delivery by ID' })
  @ApiParam({ name: 'id', description: 'Delivery ID' })
  @ApiResponse({ status: 200, description: 'Delivery retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Delivery not found' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.deliveriesService.findOne(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update delivery status' })
  @ApiParam({ name: 'id', description: 'Delivery ID' })
  @ApiQuery({ name: 'status', enum: DeliveryStatus, description: 'New delivery status' })
  @ApiResponse({ status: 200, description: 'Delivery status updated successfully' })
  @ApiResponse({ status: 404, description: 'Delivery not found' })
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Query('status') status: DeliveryStatus
  ) {
    return this.deliveriesService.updateStatus(id, status);
  }
}
