import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CuisineService } from './cuisine.service';
import { CreateCuisineDto } from './dto/create-cuisine.dto';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('cuisine')
export class CuisineController {
  constructor(private readonly cuisineService: CuisineService) {}

  @Get()
  findAll() {
    return this.cuisineService.findAll();
  }

  @UseGuards(JwtGuard)
  @Post()
  create(@Body() dto: CreateCuisineDto) {
    return this.cuisineService.create(dto);
  }

  @UseGuards(JwtGuard)
  @Post('link/:restaurantId/:cuisineId')
  link(
    @Param('restaurantId') restaurantId: string,
    @Param('cuisineId') cuisineId: string,
  ) {
    return this.cuisineService.linkToRestaurant(restaurantId, cuisineId);
  }

  @UseGuards(JwtGuard)
  @Delete('link/:restaurantId/:cuisineId')
  unlink(
    @Param('restaurantId') restaurantId: string,
    @Param('cuisineId') cuisineId: string,
  ) {
    return this.cuisineService.unlinkFromRestaurant(restaurantId, cuisineId);
  }

  @Get('restaurant/:restaurantId')
  getForRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.cuisineService.getCuisinesForRestaurant(restaurantId);
  }
}
