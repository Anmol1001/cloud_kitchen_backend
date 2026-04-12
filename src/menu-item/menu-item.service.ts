import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';

@Injectable()
export class MenuItemService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateMenuItemDto) {
    const category = await this.databaseService.menuCategory.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');

    if (dto.subCategoryId) {
      const sub = await this.databaseService.menuSubCategory.findUnique({
        where: { id: dto.subCategoryId },
      });
      if (!sub) throw new NotFoundException('Sub category not found');
    }

    return this.databaseService.menuItems.create({
      data: dto,
      include: {
        category: true,
        subCategory: true,
        menuItemsFoodCategories: {
          include: { foodCategory: true },
        },
      },
    });
  }

  async findByRestaurant(restaurantId: string) {
    return this.databaseService.menuItems.findMany({
      where: { restaurantId },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        subCategory: true,
        menuItemsFoodCategories: {
          include: { foodCategory: true },
        },
      },
    });
  }

  async findByCategory(categoryId: string) {
    return this.databaseService.menuItems.findMany({
      where: { categoryId },
      include: {
        subCategory: true,
        menuItemsFoodCategories: {
          include: { foodCategory: true },
        },
        menuItemDeals: true,
      },
    });
  }

  async findOne(id: string) {
    const item = await this.databaseService.menuItems.findUnique({
      where: { id },
      include: {
        category: true,
        subCategory: true,
        menuItemsFoodCategories: {
          include: { foodCategory: true },
        },
      },
    });
    if (!item) throw new NotFoundException('Menu item not found');
    return item;
  }

  async update(id: string, dto: Partial<CreateMenuItemDto>) {
    await this.findOne(id);

    const {
      restaurantId: _r,
      categoryId: _c,
      subCategoryId: _s,
      ...updateData
    } = dto;

    return this.databaseService.menuItems.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.databaseService.menuItems.delete({ where: { id } });
  }

  // ── Food Category Tags ───────────────────────────────────

  async linkFoodCategory(menuItemId: string, foodCategoryId: string) {
    await this.findOne(menuItemId);

    const foodCat = await this.databaseService.foodCategory.findUnique({
      where: { id: foodCategoryId },
    });
    if (!foodCat) throw new NotFoundException('Food category not found');

    const existing = await this.databaseService.menuItemsFoodCategory.findFirst(
      {
        where: { menuItemId, foodCategoryId },
      },
    );
    if (existing) return existing;

    return this.databaseService.menuItemsFoodCategory.create({
      data: { menuItemId, foodCategoryId },
    });
  }

  async unlinkFoodCategory(menuItemId: string, foodCategoryId: string) {
    const existing = await this.databaseService.menuItemsFoodCategory.findFirst(
      {
        where: { menuItemId, foodCategoryId },
      },
    );
    if (!existing) throw new NotFoundException('Link not found');

    return this.databaseService.menuItemsFoodCategory.delete({
      where: { id: existing.id },
    });
  }

  // ── Search Menu Items ───────────────────────────────────

  async searchInRestaurant(restaurantId: string, query: string) {
    return this.databaseService.menuItems.findMany({
      where: {
        restaurantId,
        isAvailable: true,
        name: {
          contains: query,
          mode: 'insensitive',
        },
      },
      include: {
        category: true,
        subCategory: true,
      },
      take: 20,
    });
  }

  async getRestaurantPreview(restaurantId: string) {
    return this.databaseService.menuItems.findMany({
      where: {
        restaurantId,
        isAvailable: true,
      },
      include: {
        category: true,
      },
      take: 12,
      orderBy: { isBestseller: 'desc' }, // bestsellers first in preview
    });
  }
}
