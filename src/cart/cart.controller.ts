import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { AddItemDto } from './dto/add-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';
import { AuthRequest } from 'src/auth/types/jwtpayload.types';

// All cart routes are protected — you must be logged in
@UseGuards(JwtGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@Req() req: AuthRequest) {
    return this.cartService.getCart(req.user.id);
  }

  @Post('item')
  addItem(@Req() req: AuthRequest, @Body() dto: AddItemDto) {
    return this.cartService.addItem(req.user.id, dto);
  }

  @Patch('item/:cartItemId')
  updateItem(
    @Req() req: AuthRequest,
    @Param('cartItemId') cartItemId: string,
    @Body() dto: UpdateItemDto,
  ) {
    return this.cartService.updateItem(req.user.id, cartItemId, dto);
  }

  @Delete()
  clearCart(@Req() req: AuthRequest) {
    return this.cartService.clearCart(req.user.id);
  }
}
