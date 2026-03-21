import {
  Body,
  Controller,
  Delete,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { OTPType, Prisma } from 'generated/prisma/client';
import { UserService } from './user.service';
import { RequestTokenDto } from './dto/requestToken.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(@Body() userDto: Prisma.UserCreateInput) {
    await this.userService.register(userDto);
    return {
      message: 'User is created successfully and Check Email for verification',
    };
  }

  @Post('request-otp')
  async requestOtp(@Body() requestTokenDto: RequestTokenDto) {
    const { email } = requestTokenDto;
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userService.emailVerification(user, OTPType.OTP);
    return {
      message: 'OTP is successfully send. Please check you email',
    };
  }

  @Post('forgot-password')
  async forgotPassword(@Body() requestTokenDto: RequestTokenDto) {
    const { email } = requestTokenDto;
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.userService.emailVerification(user, OTPType.RESET_PASSWORD);
    return {
      message:
        'Reset Password link is send successfully. Please check you email',
    };
  }

  @Delete(':id')
  async deleteUser(@Param('id') id: string) {
    return await this.userService.deleteUser(id);
  }
}
