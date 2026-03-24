import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';
import { CreateAddressDto } from './dto/create-address.dto';

@Injectable()
export class UserAddressService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(userId: string, dto: CreateAddressDto) {
    if (dto.isDefault) {
      await this.databaseService.userAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return this.databaseService.userAddress.create({
      data: { ...dto, userId },
    });
  }

  async findAll(userId: string) {
    return this.databaseService.userAddress.findMany({
      where: { userId },
      orderBy: { isDefault: 'desc' }, // default address comes first
    });
  }

  async findOne(id: string, userId: string) {
    const address = await this.databaseService.userAddress.findFirst({
      where: { id, userId },
    });
    if (!address) throw new NotFoundException('Address not found');
    return address;
  }

  async setDefault(id: string, userId: string) {
    await this.findOne(id, userId); // verify it belongs to user

    await this.databaseService.userAddress.updateMany({
      where: { userId },
      data: { isDefault: false },
    });

    // Set new default
    return this.databaseService.userAddress.update({
      where: { id },
      data: { isDefault: true },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId); // verify it belongs to user
    return this.databaseService.userAddress.delete({ where: { id } });
  }
}
