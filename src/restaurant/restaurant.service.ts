import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { DatabaseService } from 'src/database/database.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateRestaurantDto) {
    return this.databaseService.restaurant.create({
      data: dto,
    });
  }

  async findAll() {
    return this.databaseService.restaurant.findMany({
      include: {
        restaurantCuisines: {
          include: { cuisine: true },
        },
        restaurantOperatingHours: true,
      },
    });
  }

  async findOne(id: string) {
    const restaurant = await this.databaseService.restaurant.findUnique({
      where: { id },
      include: {
        restaurantCuisines: {
          include: { cuisine: true },
        },
        restaurantOperatingHours: true,
        deliveryZones: true,
        menuCategory: {
          include: {
            menuSubCategory: true,
          },
        },
      },
    });

    if (!restaurant) {
      throw new NotFoundException(`Restaurant with id ${id} not found`);
    }

    return restaurant;
  }

  async update(id: string, dto: UpdateRestaurantDto) {
    await this.findOne(id);

    return this.databaseService.restaurant.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.databaseService.restaurant.delete({
      where: { id },
    });
  }
}
