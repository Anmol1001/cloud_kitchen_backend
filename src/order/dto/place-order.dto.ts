import { IsEnum, IsNumber, IsOptional, IsUUID } from 'class-validator';
import {
  DeliveryType,
  PaymentMethod,
  DeliveryInstruction,
} from 'generated/prisma/client';

export class PlaceOrderDto {
  @IsUUID()
  deliveryAddressId: string;

  @IsEnum(DeliveryType)
  deliveryType: DeliveryType;

  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsEnum(DeliveryInstruction)
  @IsOptional()
  deliveryInstructions?: DeliveryInstruction;

  @IsUUID()
  @IsOptional()
  couponId?: string;

  @IsNumber()
  @IsOptional()
  tipAmount?: number;
}
