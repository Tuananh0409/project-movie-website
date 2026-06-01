import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VipPackage } from '../../entities/vip-package.entity';
import { Order } from '../../entities/order.entity';
import { VipPackageService } from './vip-package.service';
import {
  VipPackageAdminController,
  VipPackageController,
} from './vip-package.controller';
import { RolesGuard } from '../auth/roles.guard';

@Module({
  imports: [TypeOrmModule.forFeature([VipPackage, Order])],
  controllers: [VipPackageController, VipPackageAdminController],
  providers: [VipPackageService, RolesGuard],
  exports: [VipPackageService],
})
export class VipPackageModule {}
