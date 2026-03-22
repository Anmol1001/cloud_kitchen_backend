import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateCuisineDto } from './dto/create-cuisine.dto';

@Injectable()
export class CuisineService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateCuisineDto) {
    return this.databaseService.cuisine.create({
      data: dto,
    });
  }

  async findAll() {
    return this.databaseService.cuisine.findMany();
  }

  async linkToRestaurant(restaurantId: string, cuisineId: string) {
    const restaurant = await this.databaseService.restaurant.findUnique({
      where: { id: restaurantId },
    });
    if (!restaurant) throw new NotFoundException('Restaurant not found');

    const cuisine = await this.databaseService.cuisine.findUnique({
      where: { id: cuisineId },
    });

    if (!cuisine) throw new NotFoundException('Cuisine not found');

    const existing = await this.databaseService.restaurantCuisine.findFirst({
      where: { restaurantId, cuisineId },
    });
    if (existing) return existing;

    return this.databaseService.restaurantCuisine.create({
      data: { restaurantId, cuisineId },
    });
  }

  async unlinkFromRestaurant(restaurantId: string, cuisineId: string) {
    const existing = await this.databaseService.restaurantCuisine.findFirst({
      where: { restaurantId, cuisineId },
    });
    if (!existing) throw new NotFoundException('Link not found');

    return this.databaseService.restaurantCuisine.delete({
      where: { id: existing.id },
    });
  }

  async getCuisinesForRestaurant(restaurantId: string) {
    return this.databaseService.restaurantCuisine.findMany({
      where: { restaurantId },
      include: { cuisine: true },
    });
  }
}
