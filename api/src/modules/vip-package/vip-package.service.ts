import {
  Injectable,
  NotFoundException,
  BadRequestException,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { VipPackage } from '../../entities/vip-package.entity';
import { Order } from '../../entities/order.entity';
import { CreateVipPackageDto } from './dto/create-vip-package.dto';
import { UpdateVipPackageDto } from './dto/update-vip-package.dto';

const DEFAULT_PACKAGES: Array<{
  name: string;
  days: number;
  price: number;
  description: string;
  savings_label: string | null;
  sort_order: number;
}> = [
  {
    name: 'Gói 1 tháng',
    days: 30,
    price: 29000,
    description: 'Truy cập VIP trong 30 ngày',
    savings_label: null,
    sort_order: 1,
  },
  {
    name: 'Gói 3 tháng',
    days: 90,
    price: 79000,
    description: 'Truy cập VIP trong 90 ngày',
    savings_label: 'Tiết kiệm 8%',
    sort_order: 2,
  },
  {
    name: 'Gói 1 năm',
    days: 365,
    price: 199000,
    description: 'Truy cập VIP trong 365 ngày',
    savings_label: 'Tiết kiệm 42%',
    sort_order: 3,
  },
];

@Injectable()
export class VipPackageService implements OnModuleInit {
  private readonly logger = new Logger(VipPackageService.name);

  constructor(
    @InjectRepository(VipPackage)
    private readonly vipPackageRepository: Repository<VipPackage>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  async onModuleInit() {
    await this.seedDefaultsIfEmpty();
  }

  private async seedDefaultsIfEmpty() {
    const count = await this.vipPackageRepository.count();
    if (count > 0) return;
    this.logger.log('vip_packages trống — seed 3 gói mặc định');
    await this.vipPackageRepository.save(
      DEFAULT_PACKAGES.map((p) => this.vipPackageRepository.create(p)),
    );
  }

  findAllPublic(): Promise<VipPackage[]> {
    return this.vipPackageRepository.find({
      where: { is_active: true },
      order: { sort_order: 'ASC', days: 'ASC' },
    });
  }

  findAllAdmin(): Promise<VipPackage[]> {
    return this.vipPackageRepository.find({
      order: { sort_order: 'ASC', days: 'ASC' },
    });
  }

  async findOne(id: number): Promise<VipPackage> {
    const pkg = await this.vipPackageRepository.findOne({ where: { id } });
    if (!pkg) {
      throw new NotFoundException(`Không tìm thấy gói VIP id=${id}`);
    }
    return pkg;
  }

  async findOneActive(id: number): Promise<VipPackage> {
    const pkg = await this.findOne(id);
    if (!pkg.is_active) {
      throw new BadRequestException('Gói VIP đã ngưng phát hành');
    }
    return pkg;
  }

  async create(dto: CreateVipPackageDto): Promise<VipPackage> {
    const pkg = this.vipPackageRepository.create({
      name: dto.name.trim(),
      days: dto.days,
      price: dto.price,
      description: dto.description?.trim() || null,
      savings_label: dto.savings_label?.trim() || null,
      is_active: dto.is_active ?? true,
      sort_order: dto.sort_order ?? 0,
    });
    return this.vipPackageRepository.save(pkg);
  }

  async update(id: number, dto: UpdateVipPackageDto): Promise<VipPackage> {
    const pkg = await this.findOne(id);
    if (dto.name !== undefined) pkg.name = dto.name.trim();
    if (dto.days !== undefined) pkg.days = dto.days;
    if (dto.price !== undefined) pkg.price = dto.price;
    if (dto.description !== undefined) {
      pkg.description = dto.description?.trim() || null;
    }
    if (dto.savings_label !== undefined) {
      pkg.savings_label = dto.savings_label?.trim() || null;
    }
    if (dto.is_active !== undefined) pkg.is_active = dto.is_active;
    if (dto.sort_order !== undefined) pkg.sort_order = dto.sort_order;
    return this.vipPackageRepository.save(pkg);
  }

  async remove(id: number): Promise<{ message: string; soft_deleted: boolean }> {
    const pkg = await this.findOne(id);
    const orderCount = await this.orderRepository.count({
      where: { vip_package_id: id },
    });

    if (orderCount > 0) {
      pkg.is_active = false;
      await this.vipPackageRepository.save(pkg);
      return {
        message: `Gói đã có ${orderCount} đơn — không thể xoá hẳn, đã chuyển sang trạng thái ngưng phát hành.`,
        soft_deleted: true,
      };
    }

    await this.vipPackageRepository.delete(id);
    return { message: 'Đã xoá gói VIP', soft_deleted: false };
  }
}
