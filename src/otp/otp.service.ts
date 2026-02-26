/* eslint-disable @typescript-eslint/no-unsafe-call */
import { BadRequestException, Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import * as crypto from 'crypto';
import * as bcrypt from 'bcryptjs';
import { OTPType, User } from 'generated/prisma/client';
import { JsonWebTokenError, JwtService, TokenExpiredError } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from 'src/auth/types/jwtpayload.types';

@Injectable()
export class OTPService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateToken(user: User, type: OTPType) {
    if (type === OTPType.OTP) {
      //generate opt token
      const otp = crypto.randomInt(10000, 99999).toString();
      const hashedOTP = await bcrypt.hash(otp, 10);
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

      const existingOtp = await this.databaseService.otp.findFirst({
        where: {
          userId: user.id,
          type,
        },
      });

      if (existingOtp) {
        console.log('Existing......');
        await this.databaseService.otp.update({
          where: {
            id: existingOtp.id,
          },
          data: {
            token: hashedOTP,
            expiresAt,
          },
        });
      } else {
        await this.databaseService.otp.create({
          data: {
            userId: user.id,
            token: hashedOTP,
            type,
            expiresAt,
          },
        });
      }

      return otp;
    } else if (type === OTPType.RESET_PASSWORD) {
      const resetToken = this.jwtService.sign(
        { id: user.id, email: user.email },
        {
          secret: this.configService.get<string>('JWT_RESET_SECRET'),
          expiresIn: '15m',
        },
      );
      return resetToken;
    }
  }

  async validateOtp(userId: string, token?: string) {
    const validateToken = await this.databaseService.otp.findFirst({
      where: {
        userId: userId,
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    if (!validateToken) {
      throw new BadRequestException('OTP is expired, request a new one');
    }

    if (!token) {
      throw new BadRequestException('OTP is required');
    }

    const isMatch = await bcrypt.compare(token, validateToken.token);

    if (!isMatch) {
      throw new BadRequestException('Invalid Otp. Please try again later');
    }

    return true;
  }

  validateResetToken(token: string) {
    try {
      const decoded = this.jwtService.verify<JwtPayload>(token, {
        secret: this.configService.get<string>('JWT_RESET_SECRET'),
      });
      return decoded.id;
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        throw new BadRequestException(
          'The reset token has expired. Please request a new one',
        );
      }

      if (err instanceof JsonWebTokenError) {
        throw new BadRequestException('Invalid reset token');
      }

      throw err; // fallback (important)
    }
  }
}
