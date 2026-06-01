import { PartialType } from '@nestjs/mapped-types';
import { CreateVipPackageDto } from './create-vip-package.dto';

export class UpdateVipPackageDto extends PartialType(CreateVipPackageDto) {}
