import { Controller, Get, Post, Body, Patch, Param, Delete, ParseIntPipe, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { DishesService } from './dishes.service';
import { Dish, AvailabilityStatus } from '../../entities/dish.entity';

@ApiTags('dishes')
@Controller('dishes')
export class DishesController {
  constructor(private readonly dishesService: DishesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new dish' })
  @ApiResponse({ status: 201, description: 'Dish created successfully' })
  async create(@Body() dishData: Partial<Dish>) {
    return this.dishesService.create(dishData);
  }

  @Get()
  @ApiOperation({ summary: 'Get all dishes' })
  @ApiQuery({ name: 'restaurantId', required: false, description: 'Filter by restaurant ID' })
  @ApiResponse({ status: 200, description: 'Dishes retrieved successfully' })
  async findAll(@Query('restaurantId') restaurantId?: number) {
    if (restaurantId) {
      return this.dishesService.findByRestaurant(restaurantId);
    }
    return this.dishesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get dish by ID' })
  @ApiParam({ name: 'id', description: 'Dish ID' })
  @ApiResponse({ status: 200, description: 'Dish retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Dish not found' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.dishesService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update dish' })
  @ApiParam({ name: 'id', description: 'Dish ID' })
  @ApiResponse({ status: 200, description: 'Dish updated successfully' })
  @ApiResponse({ status: 404, description: 'Dish not found' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dishData: Partial<Dish>
  ) {
    return this.dishesService.update(id, dishData);
  }

  @Patch(':id/availability')
  @ApiOperation({ summary: 'Update dish availability status' })
  @ApiParam({ name: 'id', description: 'Dish ID' })
  @ApiResponse({ status: 200, description: 'Dish availability updated successfully' })
  @ApiResponse({ status: 404, description: 'Dish not found' })
  async updateAvailability(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: AvailabilityStatus
  ) {
    return this.dishesService.updateAvailability(id, status);
  }

  @Patch(':id/popularity')
  @ApiOperation({ summary: 'Update dish popularity score' })
  @ApiParam({ name: 'id', description: 'Dish ID' })
  @ApiResponse({ status: 200, description: 'Dish popularity updated successfully' })
  @ApiResponse({ status: 404, description: 'Dish not found' })
  async updatePopularity(
    @Param('id', ParseIntPipe) id: number,
    @Body('score') score: number
  ) {
    return this.dishesService.updatePopularityScore(id, score);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete dish' })
  @ApiParam({ name: 'id', description: 'Dish ID' })
  @ApiResponse({ status: 200, description: 'Dish deleted successfully' })
  @ApiResponse({ status: 404, description: 'Dish not found' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.dishesService.remove(id);
    return { message: 'Dish deleted successfully' };
  }
}
