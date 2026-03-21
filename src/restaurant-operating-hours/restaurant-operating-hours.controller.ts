import { Body, Controller, Post } from '@nestjs/common';
import { RestaurantOperatingHoursService } from './restaurant-operating-hours.service';
import { Prisma } from 'generated/prisma/client';

@Controller('restaurant-operating-hours')
export class RestaurantOperatingHoursController {
  constructor(
    private readonly restaurantOperatingHoursService: RestaurantOperatingHoursService,
  ) {}
  @Post()
  async setRestaurnatOperatingHours(
    @Body() dto: Prisma.RestaurantOperatingHoursUncheckedCreateInput,
  ) {
    return await this.restaurantOperatingHoursService.setRestaurantHours(dto);
  }
}
