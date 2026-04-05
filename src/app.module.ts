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
import { UserAddressModule } from './user-address/user-address.module';
import { OrderService } from './order/order.service';
import { OrderController } from './order/order.controller';
import { OrderModule } from './order/order.module';
import { DiscoveryModule } from './discovery/discovery.module';
import { PractiveModule } from './practive/practive.module';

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
    UserAddressModule,
    OrderModule,
    DiscoveryModule,
    PractiveModule,
  ],
  controllers: [AppController, OrderController],
  providers: [AppService, OrderService],
})
export class AppModule {}
