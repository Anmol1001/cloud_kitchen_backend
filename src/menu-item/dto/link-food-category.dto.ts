import { IsUUID } from 'class-validator';

export class LinkFoodCategoryDto {
  @IsUUID()
  foodCategoryId: string;
}
