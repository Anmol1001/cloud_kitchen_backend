import { IsString, IsUrl } from 'class-validator';

export class CreateCuisineDto {
  @IsString()
  name: string;

  @IsUrl()
  icon_url: string;
}
