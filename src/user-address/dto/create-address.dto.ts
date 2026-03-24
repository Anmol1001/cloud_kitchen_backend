import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { Label } from 'generated/prisma/client';

export class CreateAddressDto {
  @IsEnum(Label)
  label: Label;

  @IsString()
  addressLine: string;

  @IsString()
  @IsOptional()
  landmark?: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
