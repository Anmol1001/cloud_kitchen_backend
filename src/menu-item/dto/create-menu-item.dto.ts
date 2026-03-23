import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
} from 'class-validator';

export class CreateMenuItemDto {
  @IsUUID()
  restaurantId: string;

  @IsUUID()
  categoryId: string;

  @IsUUID()
  @IsOptional()
  subCategoryId?: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  price: number;

  @IsUrl()
  @IsOptional()
  image_url?: string;

  @IsBoolean()
  @IsOptional()
  isVeg?: boolean;

  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;

  @IsBoolean()
  @IsOptional()
  isBestseller?: boolean;

  @IsInt()
  prepTime: number; // in minutes
}
