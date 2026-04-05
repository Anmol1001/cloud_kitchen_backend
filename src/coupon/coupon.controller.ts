import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CouponService } from './coupon.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  // GET /coupon — all coupons (admin)
  @UseGuards(JwtGuard)
  @Get()
  findAll() {
    return this.couponService.findAll();
  }

  // GET /coupon/restaurant/:restaurantId — coupons for a restaurant
  @Get('restaurant/:restaurantId')
  findByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.couponService.findByRestaurant(restaurantId);
  }

  // GET /coupon/global — platform-wide coupons
  @Get('global')
  findGlobal() {
    return this.couponService.findGlobal();
  }

  // POST /coupon — create coupon (admin only)
  @UseGuards(JwtGuard)
  @Post()
  create(@Body() dto: CreateCouponDto) {
    return this.couponService.create(dto);
  }

  // DELETE /coupon/:id
  @UseGuards(JwtGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.couponService.remove(id);
  }
}
