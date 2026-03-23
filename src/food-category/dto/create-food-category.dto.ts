import { IsInt, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateFoodCategoryDto {
  @IsString()
  name: string;

  @IsUrl()
  iconUrl: string;

  @IsInt()
  @IsOptional()
  displayOrder?: number;
}
