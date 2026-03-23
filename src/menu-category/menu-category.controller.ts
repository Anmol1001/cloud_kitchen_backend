import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { MenuCategoryService } from './menu-category.service';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';
import { CreateMenuCategoryDto } from './dto/create-menu-category.dto';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';

@Controller('menu-category')
export class MenuCategoryController {
  constructor(private readonly menuCategoryService: MenuCategoryService) {}

  @UseGuards(JwtGuard)
  @Post()
  createCategory(@Body() dto: CreateMenuCategoryDto) {
    return this.menuCategoryService.createCategory(dto);
  }

  @Get('restaurant/:restaurantId')
  getCategoriesByRestaurant(@Param('restaurantId') restaurantId: string) {
    return this.menuCategoryService.getCategoriesByRestaurant(restaurantId);
  }

  @UseGuards(JwtGuard)
  @Patch(':id')
  updateCategory(
    @Param('id') id: string,
    @Body() dto: Partial<CreateMenuCategoryDto>,
  ) {
    return this.menuCategoryService.updateCategory(id, dto);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  removeCategory(@Param('id') id: string) {
    return this.menuCategoryService.removeCategory(id);
  }

  // ── Sub Categories ───────────────────────────────────────

  @UseGuards(JwtGuard)
  @Post('sub')
  createSubCategory(@Body() dto: CreateSubCategoryDto) {
    return this.menuCategoryService.createSubCategory(dto);
  }

  @UseGuards(JwtGuard)
  @Patch('sub/:id')
  updateSubCategory(
    @Param('id') id: string,
    @Body() dto: Partial<CreateSubCategoryDto>,
  ) {
    return this.menuCategoryService.updateSubCategory(id, dto);
  }

  @UseGuards(JwtGuard)
  @Delete('sub/:id')
  removeSubCategory(@Param('id') id: string) {
    return this.menuCategoryService.removeSubCategory(id);
  }
}
