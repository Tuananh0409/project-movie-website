import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Raw } from 'typeorm';
import { User } from 'src/entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async create(data: Partial<User>) {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  async findByEmail(email: string) {
    return this.userRepo.findOne({ where: { email } });
  }

  async findByUsername(username: string) {
    const trimmed = username.trim();
    if (!trimmed) return null;

    return this.userRepo.findOne({
      where: {
        username: Raw((alias) => `LOWER(${alias}) = LOWER(:username)`, { username: trimmed }),
      },
    });
  }

  async findById(id: number) {
    return this.userRepo.findOne({ where: { id } });
  }

  async update(id: number, data: Partial<User>) {
    await this.userRepo.update(id, data);
    return this.findById(id);
  }

  // 👇 Hàm lấy tất cả user
  async findAll(): Promise<User[]> {
    return this.userRepo.find();
  }

  // 👇 Nâng cấp user lên VIP
  async upgradeToVip(userId: number, days: number) {
    const user = await this.findById(userId);
    if (!user) throw new Error('User not found');

    const expiryDate = new Date(
      Date.now() + days * 24 * 60 * 60 * 1000,
    );

    await this.userRepo.update(userId, {
      isVip: true,
      vipExpiryDate: expiryDate,
    });

    return { ...user, isVip: true, vipExpiryDate: expiryDate };
  }

  // 👇 Gia hạn VIP
  async renewVip(userId: number, days: number) {
    const user = await this.findById(userId);
    if (!user) throw new Error('User not found');

    let expiryDate = new Date();
    // Nếu đã là VIP và chưa hết hạn, gia hạn từ ngày hết hạn
    if (user.isVip && user.vipExpiryDate && user.vipExpiryDate > new Date()) {
      expiryDate = new Date(user.vipExpiryDate.getTime() + days * 24 * 60 * 60 * 1000);
    } else {
      // Ngược lại, gia hạn từ hôm nay
      expiryDate = new Date(new Date().getTime() + days * 24 * 60 * 60 * 1000);
    }

    await this.userRepo.update(userId, {
      isVip: true,
      vipExpiryDate: expiryDate,
    });

    return { ...user, isVip: true, vipExpiryDate: expiryDate };
  }

  // 👇 Kiểm tra trạng thái VIP
  async checkVipStatus(userId: number) {
    const user = await this.findById(userId);
    if (!user) throw new Error('User not found');

    const now = new Date();
    const isVipActive = user.isVip && user.vipExpiryDate && user.vipExpiryDate > now;

    return {
      userId: user.id,
      isVip: user.isVip,
      isVipActive,
      vipExpiryDate: user.vipExpiryDate,
      daysRemaining: isVipActive && user.vipExpiryDate
        ? Math.ceil((user.vipExpiryDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
        : 0,
    };
  }

  // 👇 Hủy VIP
  async cancelVip(userId: number) {
    const user = await this.findById(userId);
    if (!user) throw new Error('User not found');

    await this.userRepo.update(userId, {
      isVip: false,
      vipExpiryDate: null,
    });

    return this.findById(userId);
  }

  async remove(id: number): Promise<void> {
    await this.userRepo.delete(id);
  }
}
