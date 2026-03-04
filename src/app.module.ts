import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { EmailModule } from './email/email.module';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { RestaurantOperatingHoursModule } from './restaurant-operating-hours/restaurant-operating-hours.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EmailModule,
    DatabaseModule,
    UserModule,
    AuthModule,
    RestaurantOperatingHoursModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
