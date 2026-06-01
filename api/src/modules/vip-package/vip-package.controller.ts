import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { VipPackageService } from './vip-package.service';
import { CreateVipPackageDto } from './dto/create-vip-package.dto';
import { UpdateVipPackageDto } from './dto/update-vip-package.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('vip-packages')
export class VipPackageController {
  constructor(private readonly vipPackageService: VipPackageService) {}

  /** Public — danh sách gói đang phát hành cho user chọn mua */
  @Get()
  async findAllPublic() {
    const packages = await this.vipPackageService.findAllPublic();
    return { success: true, packages };
  }
}

@Controller('vip-packages/admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class VipPackageAdminController {
  constructor(private readonly vipPackageService: VipPackageService) {}

  /** Admin — danh sách tất cả gói (kể cả ngưng phát hành) */
  @Get()
  async findAll() {
    const packages = await this.vipPackageService.findAllAdmin();
    return { success: true, packages };
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const pkg = await this.vipPackageService.findOne(id);
    return { success: true, package: pkg };
  }

  @Post()
  async create(@Body() dto: CreateVipPackageDto) {
    try {
      const pkg = await this.vipPackageService.create(dto);
      return { success: true, package: pkg };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Tạo gói thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVipPackageDto,
  ) {
    try {
      const pkg = await this.vipPackageService.update(id, dto);
      return { success: true, package: pkg };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Cập nhật thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    try {
      return { success: true, ...(await this.vipPackageService.remove(id)) };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Xoá thất bại';
      throw new HttpException(message, HttpStatus.BAD_REQUEST);
    }
  }
}
