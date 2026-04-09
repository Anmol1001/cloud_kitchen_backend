import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { EsewaService } from './esewa.service';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';
import { AuthRequest } from 'src/auth/types/jwtpayload.types';

@Controller('esewa')
export class EsewaController {
  constructor(private readonly esewaService: EsewaService) {}

  // Called by frontend before opening WebView
  @UseGuards(JwtGuard)
  @Post('initiate/:orderId')
  initiatePayment(@Param('orderId') orderId: string, @Req() req: AuthRequest) {
    return this.esewaService.initiatePayment(orderId, req.user.id);
  }

  // eSewa redirects here after payment
  @Get('verify')
  async verifyPayment(@Query('data') data: string) {
    const html = await this.esewaService.verifyPayment(data);
    return html; // returns raw HTML that the WebView reads
  }

  @Get('failure')
  handleFailure() {
    return this.esewaService.handleFailure();
  }
}
