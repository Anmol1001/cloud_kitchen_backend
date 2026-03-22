import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class CreateDeliveryZoneDto {
  @IsUUID()
  restaurantId: string;

  @IsNumber()
  minDistanceKm: number;

  @IsNumber()
  maxDistanceKm: number;

  @IsNumber()
  deliveryFee: number;

  @IsInt()
  estimatedTimeMin: number;

  @IsInt()
  estimatedTimeMax: number;

  @IsBoolean()
  @IsOptional()
  isBolt?: boolean;
}
