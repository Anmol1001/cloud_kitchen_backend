import { IsInt, IsUUID, Min } from 'class-validator';

export class AddItemDto {
  @IsUUID()
  restaurantId: string;

  @IsUUID()
  menuItemId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}
