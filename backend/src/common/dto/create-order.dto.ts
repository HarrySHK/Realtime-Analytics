import { IsNotEmpty, IsNumber, IsArray, ValidateNested, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderItemDto {
  @ApiProperty({ description: 'Dish ID' })
  @IsNotEmpty()
  @IsNumber()
  dishId: number;

  @ApiProperty({ description: 'Quantity of the dish' })
  @IsNotEmpty()
  @IsNumber()
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ description: 'Restaurant ID' })
  @IsNotEmpty()
  @IsNumber()
  restaurantId: number;

  @ApiProperty({ description: 'User ID' })
  @IsNotEmpty()
  @IsNumber()
  userId: number;

  @ApiProperty({ description: 'Order items', type: [CreateOrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  orderItems: CreateOrderItemDto[];

  @ApiProperty({ description: 'Assigned driver name', required: false })
  @IsOptional()
  @IsString()
  assignedDriver?: string;
}
