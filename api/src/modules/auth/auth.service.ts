// auth.service.ts
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import { User } from 'src/entities/user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
  ) {}

  async register(dto: User) {
    const trimmedEmail = dto.email?.trim();
    const trimmedUsername = dto.username?.trim();

    if (!trimmedEmail || !trimmedUsername || !dto.password) {
      return {
        success: false,
        message: 'Vui lòng điền đầy đủ thông tin',
      };
    }

    const existingEmail = await this.userService.findByEmail(trimmedEmail);
    if (existingEmail) {
      return {
        success: false,
        message: 'Email đã tồn tại, vui lòng nhập email khác',
        field: 'email',
      };
    }

    const existingUsername = await this.userService.findByUsername(trimmedUsername);
    if (existingUsername) {
      return {
        success: false,
        message: 'Tên người dùng đã bị trùng',
        field: 'username',
      };
    }

    const hash = await bcrypt.hash(dto.password, 10);
    await this.userService.create({
      ...dto,
      email: trimmedEmail,
      username: trimmedUsername,
      password: hash,
      role: 'user',
    });

    return {
      success: true,
      message: 'Register successfully',
    };
  }

  async checkUsernameAvailability(username: string) {
    const trimmedUsername = username?.trim();
    if (!trimmedUsername) {
      return { available: false };
    }

    const existingUsername = await this.userService.findByUsername(trimmedUsername);
    return { available: !existingUsername };
  }

  async login(dto: User) {
    const user = await this.userService.findByEmail(dto.email);
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
    }

    const payload = { sub: user.id, email: user.email, role: user.role };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET,
      expiresIn: '30m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: '3d',
    });

    const hashedRefresh = await bcrypt.hash(refreshToken, 10);
    await this.userService.update(user.id, { hashedRefreshToken: hashedRefresh });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
        isVip: user.isVip,
        avatar: user.avatar,
      },
    };
  }

  async refreshToken(token: string): Promise<any> {
    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const user = await this.userService.findById(payload.sub);
      if (!user || !user.hashedRefreshToken) {
        throw new UnauthorizedException('Refresh token không tồn tại');
      }

      const isMatch = await bcrypt.compare(token, user.hashedRefreshToken);
      if (!isMatch) {
        throw new UnauthorizedException('Refresh token không hợp lệ');
      }

      const newAccessToken = this.jwtService.sign(
        { sub: user.id, email: user.email, role: user.role },
        { secret: process.env.JWT_ACCESS_SECRET, expiresIn: '30m' },
      );

      return { accessToken: newAccessToken };
    } catch (err) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async getAllUsers() {
    return this.userService.findAll();
  }

  // ✅ Sửa user
async updateUser(id: string, updateData: Partial<User>) {
  if (updateData.username) {
    const trimmedUsername = updateData.username.trim();
    const existingUsername = await this.userService.findByUsername(trimmedUsername);

    if (existingUsername && existingUsername.id !== +id) {
      throw new BadRequestException('Tên người dùng đã bị trùng');
    }

    updateData = { ...updateData, username: trimmedUsername };
  }

  return this.userService.update(+id, updateData);
}

// ✅ Xóa user
  async deleteUser(id: string) {
    await this.userService.remove(+id); // gọi đúng hàm trong userService
    return { message: 'User deleted successfully' };
  }

  // ✅ Đổi mật khẩu
  async changePassword(userId: number, oldPassword: string, newPassword: string) {
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Kiểm tra mật khẩu cũ
    const isPasswordValid = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Mật khẩu cũ không chính xác');
    }

    // Hash mật khẩu mới
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Cập nhật mật khẩu
    await this.userService.update(userId, { password: hashedPassword });

    return { success: true, message: 'Đổi mật khẩu thành công' };
  }
}
