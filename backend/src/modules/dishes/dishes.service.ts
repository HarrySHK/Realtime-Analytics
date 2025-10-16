import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dish, AvailabilityStatus } from '../../entities/dish.entity';

@Injectable()
export class DishesService {
  constructor(
    @InjectRepository(Dish)
    private dishRepository: Repository<Dish>,
  ) {}

  async findAll(): Promise<Dish[]> {
    return this.dishRepository.find({
      relations: ['restaurant']
    });
  }

  async findOne(id: number): Promise<Dish> {
    const dish = await this.dishRepository.findOne({
      where: { id },
      relations: ['restaurant']
    });

    if (!dish) {
      throw new NotFoundException(`Dish with ID ${id} not found`);
    }

    return dish;
  }

  async findByRestaurant(restaurantId: number): Promise<Dish[]> {
    return this.dishRepository.find({
      where: { restaurantId },
      relations: ['restaurant']
    });
  }

  async create(dishData: Partial<Dish>): Promise<Dish> {
    const dish = this.dishRepository.create(dishData);
    return this.dishRepository.save(dish);
  }

  async update(id: number, dishData: Partial<Dish>): Promise<Dish> {
    const dish = await this.findOne(id);
    Object.assign(dish, dishData);
    return this.dishRepository.save(dish);
  }

  async updateAvailability(id: number, status: AvailabilityStatus): Promise<Dish> {
    const dish = await this.findOne(id);
    dish.availabilityStatus = status;
    return this.dishRepository.save(dish);
  }

  async updatePopularityScore(id: number, score: number): Promise<Dish> {
    const dish = await this.findOne(id);
    dish.popularityScore = score;
    return this.dishRepository.save(dish);
  }

  async remove(id: number): Promise<void> {
    const dish = await this.findOne(id);
    await this.dishRepository.remove(dish);
  }
}
