import { Module } from '@nestjs/common';
import { EsewaService } from './esewa.service';
import { EsewaController } from './esewa.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [EsewaController],
  providers: [EsewaService],
  exports: [EsewaService],
})
export class EsewaModule {}
