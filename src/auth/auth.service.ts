import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { loginDto } from './dto/loginDto';
import { DatabaseService } from 'src/database/database.service';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { OTPService } from 'src/otp/otp.service';
import { UserService } from 'src/user/user.service';
import { OTPType } from 'generated/prisma/enums';

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly userService: UserService,
    private readonly otpService: OTPService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: loginDto) {
    try {
      const { email, password, otp } = loginDto;
      let user = await this.databaseService.user.findUnique({
        where: {
          email,
        },
      });
      if (!user) {
        const salt = await bcrypt.genSalt();
        const hashedPassword = await bcrypt.hash(password, salt);
        user = await this.databaseService.user.create({
          data: { email, password: hashedPassword },
        });
        await this.userService.emailVerification(user, OTPType.OTP);
        return {
          status: 'OTP_REQUIRED',
          message:
            'Account created. Please verify your email with the OTP sent.',
        };
      }

      const isPasswordMatch = await bcrypt.compare(password, user.password);
      if (!isPasswordMatch)
        throw new UnauthorizedException('Password does not match');

      if (user.accountStatus === 'UNVERIFIED') {
        if (!otp) {
          return {
            status: 'OTP_REQUIRED',
            message:
              'Your account is not verified. OTP has been resent to your email.',
          };
        } else {
          await this.verifyToken(user.id, otp);
        }
      }

      const payload = { id: user.id, email: user.email };
      const accessToken = this.jwtService.sign(payload);

      return {
        status: 'SUCCESS',
        accessToken,
        userId: user.id,
        email: user.email,
      };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException('Login Failed ');
    }
  }

  async resetPassword(token: string, newPassword: string) {
    const userId = this.otpService.validateResetToken(token);
    const user = await this.databaseService.user.findUnique({
      where: {
        id: userId,
      },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const newPasswordHashed = await bcrypt.hash(newPassword, 10);

    await this.databaseService.user.update({
      where: {
        id: userId,
      },
      data: {
        password: newPasswordHashed,
      },
    });

    return 'Password is successfully changed';
  }

  async verifyToken(userId: string, token?: string): Promise<void> {
    await this.otpService.validateOtp(userId, token);

    const user = await this.databaseService.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    await this.databaseService.user.update({
      where: {
        id: user.id,
      },
      data: {
        accountStatus: 'VERIFIED',
      },
    });
    return;
  }
}
