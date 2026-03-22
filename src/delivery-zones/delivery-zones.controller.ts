import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DeliveryZonesService } from './delivery-zones.service';
import { CreateDeliveryZoneDto } from './dto/create-delivery-zone.dto';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('delivery-zones')
export class DeliveryZonesController {
  constructor(private readonly deliveryZonesService: DeliveryZonesService) {}

  findByRestuanrant(@Param() restaurantId: string) {
    return this.deliveryZonesService.findByRestaurant(restaurantId);
  }

  @Get('fee/:restaurantId')
  calculateFee(
    @Param('restaurantId') restaurantId: string,
    @Query('distance') distance: string,
  ) {
    return this.deliveryZonesService.calculateFee(
      restaurantId,
      parseFloat(distance),
    );
  }

  @UseGuards(JwtGuard)
  @Post()
  create(@Body() dto: CreateDeliveryZoneDto) {
    return this.deliveryZonesService.create(dto);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.deliveryZonesService.remove(id);
  }
}
