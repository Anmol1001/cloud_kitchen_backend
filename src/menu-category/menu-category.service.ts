import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateMenuCategoryDto } from './dto/create-menu-category.dto';
import { CreateSubCategoryDto } from './dto/create-sub-category.dto';

@Injectable()
export class MenuCategoryService {
  constructor(private readonly databaseService: DatabaseService) {}

  // ── Categories ──────────────────────────────────────────

  async createCategory(dto: CreateMenuCategoryDto) {
    const restaurant = await this.databaseService.restaurant.findUnique({
      where: { id: dto.restaurantId },
    });
    if (!restaurant) throw new NotFoundException('Resturant not found');

    return this.databaseService.menuCategory.create({ data: dto });
  }

  async getCategoriesByRestaurant(restaurantId: string) {
    return this.databaseService.menuCategory.findMany({
      where: { restaurantId },
      orderBy: { displayOrder: 'asc' },
      include: {
        menuSubCategory: {
          orderBy: { displayOrder: 'asc' },
        },
      },
    });
  }

  async updateCategory(id: string, dto: Partial<CreateMenuCategoryDto>) {
    const category = await this.databaseService.menuCategory.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException('Category not found');

    const { restaurantId: _, ...updateData } = dto;
    return this.databaseService.menuCategory.update({
      where: { id },
      data: updateData,
    });
  }

  async removeCategory(id: string) {
    const category = await this.databaseService.menuCategory.findUnique({
      where: { id },
    });
    if (!category) throw new NotFoundException('Category not found');

    return this.databaseService.menuCategory.delete({ where: { id } });
  }

  // ── Sub Categories ───────────────────────────────────────

  async createSubCategory(dto: CreateSubCategoryDto) {
    const category = await this.databaseService.menuCategory.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    return this.databaseService.menuSubCategory.create({ data: dto });
  }

  async updateSubCategory(id: string, dto: Partial<CreateSubCategoryDto>) {
    const sub = await this.databaseService.menuSubCategory.findUnique({
      where: { id },
    });
    if (!sub) throw new NotFoundException('Sub category not found');

    const { categoryId: _, ...updateData } = dto;
    return this.databaseService.menuSubCategory.update({
      where: { id },
      data: updateData,
    });
  }

  async removeSubCategory(id: string) {
    const sub = await this.databaseService.menuSubCategory.findUnique({
      where: { id },
    });
    if (!sub) throw new NotFoundException('Sub category not found');

    return this.databaseService.menuSubCategory.delete({ where: { id } });
  }
}
