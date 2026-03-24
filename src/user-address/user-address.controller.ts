import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { UserAddressService } from './user-address.service';
import { AuthRequest } from 'src/auth/types/jwtpayload.types';
import { CreateAddressDto } from './dto/create-address.dto';

@Controller('user-address')
export class UserAddressController {
  constructor(private readonly userAddressService: UserAddressService) {}

  @Post()
  async create(@Req() req: AuthRequest, @Body() dto: CreateAddressDto) {
    return this.userAddressService.create(req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: AuthRequest) {
    return this.userAddressService.findAll(req.user.id);
  }

  @Get()
  findOne(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.userAddressService.findOne(id, req.user.id);
  }

  @Patch(':id/default')
  setDefault(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.userAddressService.setDefault(id, req.user.id);
  }

  @Delete('id')
  remove(@Req() req: AuthRequest, @Param('id') id: string) {
    return this.userAddressService.remove(id, req.user.id);
  }
}
