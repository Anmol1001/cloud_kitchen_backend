import { Injectable } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class RestaurantService {
  constructor(private readonly databaseService: DatabaseService) {}
  async setRestaurant(dto: Prisma.RestaurantCreateInput) {
    const res = await this.databaseService.restaurant.create({
      data: dto,
    });
    return res;
  }

  async getRestaurant() {
    const res = await this.databaseService.restaurant.findMany();
    return res;
  }
}
