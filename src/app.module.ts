import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { EmailModule } from './email/email.module';
import { DatabaseModule } from './database/database.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './auth/auth.module';
import { RestaurantOperatingHoursModule } from './restaurant-operating-hours/restaurant-operating-hours.module';
import { RestaurantModule } from './restaurant/restaurant.module';
import { CuisineModule } from './cuisine/cuisine.module';
import { DeliveryZonesModule } from './delivery-zones/delivery-zones.module';
import { MenuCategoryModule } from './menu-category/menu-category.module';
import { FoodCategoryModule } from './food-category/food-category.module';
import { MenuItemModule } from './menu-item/menu-item.module';
import { CartModule } from './cart/cart.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    EmailModule,
    DatabaseModule,
    UserModule,
    AuthModule,
    RestaurantOperatingHoursModule,
    RestaurantModule,
    CuisineModule,
    DeliveryZonesModule,
    MenuCategoryModule,
    FoodCategoryModule,
    MenuItemModule,
    CartModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
