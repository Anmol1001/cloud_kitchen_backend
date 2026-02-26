import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { loginDto } from './dto/loginDto';
import { AuthService } from './auth.service';
import { JwtGuard } from './guards/jwt-auth.guard';
import { AuthRequest, ProfileResponse } from './types/jwtpayload.types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('login')
  async login(@Body() loginDto: loginDto) {
    return this.authService.login(loginDto);
  }

  @Post('reset-password')
  async resetPassword(
    @Body() { token, password }: { token: string; password: string },
  ) {
    return this.authService.resetPassword(token, password);
  }

  @UseGuards(JwtGuard)
  @Get('profile')
  getProfile(@Req() request: AuthRequest): ProfileResponse {
    return {
      message: 'Welcome to profile page',
      user: request.user,
    };
  }
}
