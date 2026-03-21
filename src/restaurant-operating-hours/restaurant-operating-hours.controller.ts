import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { RestaurantOperatingHoursService } from './restaurant-operating-hours.service';
import { Prisma } from 'generated/prisma/client';
import { CreateOperatingHoursDto } from './dto/create-operating-hours.dto';

@Controller('restaurant/:restaurantId/hours')
export class RestaurantOperatingHoursController {
  constructor(
    private readonly restaurantOperatingHoursService: RestaurantOperatingHoursService,
  ) {}

  @Get()
  getHours(@Param('restaurantId') restaurantId: string) {
    return this.restaurantOperatingHoursService.getHours(restaurantId);
  }

  @Post()
  setHours(
    @Param('restaurantId') restaurantId: string,
    @Body() dto: CreateOperatingHoursDto,
  ) {
    return this.restaurantOperatingHoursService.setHours({
      ...dto,
      restaurantId,
    });
  }
  @Post()
  async setRestaurnatOperatingHours(
    @Body() dto: Prisma.RestaurantOperatingHoursUncheckedCreateInput,
  ) {
    return await this.restaurantOperatingHoursService.setRestaurantHours(dto);
  }
}
