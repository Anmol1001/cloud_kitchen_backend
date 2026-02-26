import { Module } from '@nestjs/common';
import { OTPService } from './otp.service';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [JwtModule],
  exports: [OTPService],
  providers: [OTPService],
})
export class OtpModule {}
