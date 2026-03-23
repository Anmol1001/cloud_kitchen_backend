import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateFoodCategoryDto } from './dto/create-food-category.dto';

@Injectable()
export class FoodCategoryService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(dto: CreateFoodCategoryDto) {
    return this.databaseService.foodCategory.create({ data: dto });
  }

  async findAll() {
    return this.databaseService.foodCategory.findMany({
      orderBy: { displayOrder: 'asc' },
    });
  }

  async remove(id: string) {
    const cat = await this.databaseService.foodCategory.findUnique({
      where: { id },
    });
    if (!cat) throw new NotFoundException('Food category not found');

    return this.databaseService.foodCategory.delete({ where: { id } });
  }
}
