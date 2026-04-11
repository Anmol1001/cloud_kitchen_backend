import { IsNumber, IsOptional, IsString, IsBoolean } from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class HomeFeedDto {
  @Type(() => Number)
  @IsNumber()
  latitude: number;

  @Type(() => Number)
  @IsNumber()
  longitude: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  radiusKm?: number; // default 10km
}

export class SearchDto {
  @Type(() => Number)
  @IsNumber()
  latitude: number;

  @Type(() => Number)
  @IsNumber()
  longitude: number;

  @IsString()
  @IsOptional()
  query?: string; // search by name

  @IsString()
  @IsOptional()
  cuisineId?: string; // filter by cuisine

  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  @IsOptional()
  isVeg?: boolean; // veg only filter

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  minRating?: number; // e.g. 4.0 and above

  @IsString()
  @IsOptional()
  sortBy?: 'rating' | 'deliveryTime' | 'distance'; // sort options
}
