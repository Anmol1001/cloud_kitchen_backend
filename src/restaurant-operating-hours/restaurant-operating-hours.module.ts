import { Module } from '@nestjs/common';
import { RestaurantOperatingHoursService } from './restaurant-operating-hours.service';
import { RestaurantOperatingHoursController } from './restaurant-operating-hours.controller';

@Module({
  providers: [RestaurantOperatingHoursService],
  controllers: [RestaurantOperatingHoursController],
})
export class RestaurantOperatingHoursModule {}
