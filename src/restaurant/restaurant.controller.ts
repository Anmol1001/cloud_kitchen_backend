import { Body, Controller, Get, Post } from '@nestjs/common';
import { RestaurantService } from './restaurant.service';
import { Prisma } from 'generated/prisma/client';

@Controller('restaurant')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Post()
  setRestaurant(@Body() dto: Prisma.RestaurantCreateInput) {
    return this.restaurantService.setRestaurant(dto);
  }

  @Get()
  getRestaurant() {
    return this.restaurantService.getRestaurant();
  }
}
