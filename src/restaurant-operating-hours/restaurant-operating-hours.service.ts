import { Injectable } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { DatabaseService } from 'src/database/database.service';
import { CreateOperatingHoursDto } from './dto/create-operating-hours.dto';

@Injectable()
export class RestaurantOperatingHoursService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getHours(restaurantId: string) {
    return this.databaseService.restaurantOperatingHours.findMany({
      where: { restaurantId },
      orderBy: { dayOfWeek: 'asc' },
    });
  }

  async setHours(dto: CreateOperatingHoursDto) {
    const { restaurantId, dayOfWeek, ...updateData } = dto;

    const existing =
      await this.databaseService.restaurantOperatingHours.findFirst({
        where: { restaurantId, dayOfWeek },
      });

    if (existing) {
      return this.databaseService.restaurantOperatingHours.update({
        where: { id: existing.id },
        data: updateData, // ← only openTime, closeTime, isClosed
      });
    }

    return this.databaseService.restaurantOperatingHours.create({
      data: dto,
    });
  }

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
