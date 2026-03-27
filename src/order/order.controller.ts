import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { PlaceOrderDto } from './dto/place-order.dto';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';
import { AuthRequest } from 'src/auth/types/jwtpayload.types';
import { OrderStatus } from 'generated/prisma/client';

@UseGuards(JwtGuard)
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  placeOrder(@Req() req: AuthRequest, @Body() dto: PlaceOrderDto) {
    return this.orderService.placeOrder(req.user.id, dto);
  }

  @Get()
  getMyOrders(@Req() req: AuthRequest) {
    return this.orderService.getMyOrders(req.user.id);
  }

  @Get(':id')
  getOrderById(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.orderService.getOrderById(id, req.user.id);
  }

  // This would be called by staff/admin — we'll add role guard later
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: OrderStatus; note?: string },
  ) {
    return this.orderService.updateOrderStatus(id, body.status, body.note);
  }
}
