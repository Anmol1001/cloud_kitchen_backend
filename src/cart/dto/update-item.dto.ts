import { IsInt, Min } from 'class-validator';

export class UpdateItemDto {
  @IsInt()
  @Min(0) // 0 means remove the item
  quantity: number;
}
