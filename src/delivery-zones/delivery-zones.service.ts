import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateDeliveryZoneDto } from './dto/create-delivery-zone.dto';

@Injectable()
export class DeliveryZonesService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateDeliveryZoneDto) {
    const restaurant = await this.databaseService.restaurant.findUnique({
      where: { id: dto.restaurantId },
    });
    if (!restaurant) throw new NotFoundException();

    return this.databaseService.deliveryZones.create({ data: dto });
  }

  async findByRestaurant(restaurantId: string) {
    return this.databaseService.deliveryZones.findMany({
      where: { restaurantId },
      orderBy: { minDistanceKm: 'asc' },
    });
  }

  async remove(id: string) {
    const zone = await this.databaseService.deliveryZones.findUnique({
      where: { id },
    });
    if (!zone) throw new NotFoundException('Delivery zone not found');

    return this.databaseService.deliveryZones.delete({ where: { id } });
  }

  async calculateFee(restaurantId: string, distanceKm: number) {
    const zone = await this.databaseService.deliveryZones.findFirst({
      where: {
        restaurantId,
        minDistanceKm: { lte: distanceKm },
        maxDistanceKm: { gte: distanceKm },
      },
    });

    if (!zone) {
      return {
        available: false,
        message: 'Delivery not available for this distance',
      };
    }

    return {
      available: true,
      deliveryFee: zone.deliveryFee,
      estimatedTimeMin: zone.estimatedTimeMin,
      estimatedTimeMax: zone.estimatedTimeMax,
      isBolt: zone.isBolt,
    };
  }
}
