import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { FoodCategoryService } from './food-category.service';
import { CreateFoodCategoryDto } from './dto/create-food-category.dto';
import { JwtGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('food-category')
export class FoodCategoryController {
  constructor(private readonly foodCategoryService: FoodCategoryService) {}

  @Get()
  findAll() {
    return this.foodCategoryService.findAll();
  }

  @UseGuards(JwtGuard)
  @Post()
  create(@Body() dto: CreateFoodCategoryDto) {
    return this.foodCategoryService.create(dto);
  }

  @UseGuards(JwtGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.foodCategoryService.remove(id);
  }
}
