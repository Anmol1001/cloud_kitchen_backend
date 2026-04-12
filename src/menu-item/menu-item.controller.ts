import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MenuItemService } from './menu-item.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { LinkFoodCategoryDto } from './dto/link-food-category.dto';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('menu-item')
export class MenuItemController {
  constructor(private readonly menuItemService: MenuItemService) {}

  // Public
  @Get('restaurant/:restaurantId')
  findByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.menuItemService.findByRestaurant(restaurantId);
  }

  @Get('category/:categoryId')
  findByCategory(@Param('categoryId') categoryId: string) {
    return this.menuItemService.findByCategory(categoryId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.menuItemService.findOne(id);
  }

  // GET /menu-item/search/:restaurantId?query=momo
  @Get('search/:restaurantId')
  searchInRestaurant(
    @Param('restaurantId') restaurantId: string,
    @Query('query') query: string,
  ) {
    return this.menuItemService.searchInRestaurant(restaurantId, query ?? '');
  }

  // GET /menu-item/preview/:restaurantId
  @Get('preview/:restaurantId')
  getRestaurantPreview(@Param('restaurantId') restaurantId: string) {
    return this.menuItemService.getRestaurantPreview(restaurantId);
  }

  // Protected
  @UseGuards(JwtGuard)
  @Post()
  create(@Body() dto: CreateMenuItemDto) {
    return this.menuItemService.create(dto);
  }

  @UseGuards(JwtGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: Partial<CreateMenuItemDto>) {
    return this.menuItemService.update(id, dto);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.menuItemService.remove(id);
  }

  // Food category tags
  @UseGuards(JwtGuard)
  @Post(':id/food-category')
  linkFoodCategory(@Param('id') id: string, @Body() dto: LinkFoodCategoryDto) {
    return this.menuItemService.linkFoodCategory(id, dto.foodCategoryId);
  }

  @UseGuards(JwtGuard)
  @Delete(':id/food-category/:foodCategoryId')
  unlinkFoodCategory(
    @Param('id') id: string,
    @Param('foodCategoryId') foodCategoryId: string,
  ) {
    return this.menuItemService.unlinkFoodCategory(id, foodCategoryId);
  }
}
