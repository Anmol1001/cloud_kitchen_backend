import { Module } from '@nestjs/common';
import { RestaurantOperatingHoursService } from './restaurant-operating-hours.service';

@Module({
  providers: [RestaurantOperatingHoursService],
})
export class RestaurantOperatingHoursModule {}
