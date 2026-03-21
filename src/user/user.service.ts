import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OTPType, Prisma, User } from 'generated/prisma/client';
import { DatabaseService } from 'src/database/database.service';
import * as bcrypt from 'bcryptjs';
import { OTPService } from 'src/otp/otp.service';
import { EmailService } from 'src/email/email.service';
import { ConfigService } from '@nestjs/config';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/client';

@Injectable()
export class UserService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly otpService: OTPService,
    private readonly emailService: EmailService,
    private readonly configService: ConfigService,
  ) {}

  //register user
  async register(userDto: Prisma.UserCreateInput): Promise<void> {
    const { email, password } = userDto;
    const existingUser = await this.databaseService.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) throw new BadRequestException('Already Exist');

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await this.databaseService.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });

    return this.emailVerification(newUser, OTPType.OTP);
  }

  async emailVerification(user: User, otpType: OTPType) {
    const token = await this.otpService.generateToken(user, otpType);
    if (otpType === OTPType.OTP) {
      const emailDto = {
        recipients: [user.email],
        subject: 'Otp verification',
        html: `<strong>${token}</strong>. Please use this code for verification`,
      };

      return this.emailService.sendEmail(emailDto);
    } else if (otpType === OTPType.RESET_PASSWORD) {
      const emailDto = {
        recipients: [user.email],
        subject: 'Reset link',
        html: `Please click the link for changing your password. <a href="${this.configService.get('RESET_LINK')}?token=${token}">Reset Password</a>`,
      };

      return this.emailService.sendEmail(emailDto);
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.databaseService.user.findUnique({
      where: {
        email,
      },
    });
    return user;
  }

  async deleteUser(id: string) {
    try {
      const userId = await this.databaseService.user.delete({
        where: { id },
      });
      return { message: 'User delete successfully', user: userId };
    } catch (e) {
      if (e instanceof PrismaClientKnownRequestError && e.code === 'P2025') {
        throw new NotFoundException(`User with id ${id} not found`);
      }
    }
  }
}
