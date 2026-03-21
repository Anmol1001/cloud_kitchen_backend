import { Injectable } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class RestaurantOperatingHoursService {
  constructor(private readonly databaseService: DatabaseService) {}
  async setRestaurantHours(
    dto: Prisma.RestaurantOperatingHoursUncheckedCreateInput,
  ) {
    const { dayOfWeek, openTime, closeTime, isClosed, restaurantId } = dto;
    const res = await this.databaseService.restaurantOperatingHours.create({
      data: {
        dayOfWeek,
        openTime,
        closeTime,
        isClosed,
        restaurantId,
      },
    });
    return res;
  }
}
