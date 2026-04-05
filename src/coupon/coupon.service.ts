import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Injectable()
export class CouponService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateCouponDto) {
    return this.databaseService.coupon.create({
      data: {
        ...dto,
        validFrom: new Date(dto.validFrom),
        validUntil: new Date(dto.validUntil),
      },
    });
  }

  async findAll() {
    return this.databaseService.coupon.findMany({
      include: { restaurant: true },
    });
  }

  async findByRestaurant(restaurantId: string) {
    return this.databaseService.coupon.findMany({
      where: {
        restaurantId,
        isActive: true,
        validUntil: { gte: new Date() },
      },
    });
  }

  async findGlobal() {
    return this.databaseService.coupon.findMany({
      where: {
        restaurantId: null, // ← global coupons
        isActive: true,
        validUntil: { gte: new Date() },
      },
    });
  }

  async remove(id: string) {
    const coupon = await this.databaseService.coupon.findUnique({
      where: { id },
    });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return this.databaseService.coupon.delete({ where: { id } });
  }
}
