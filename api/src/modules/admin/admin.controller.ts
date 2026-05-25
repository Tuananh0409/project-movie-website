import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  async getStats() {
    return this.adminService.getOverviewStats();
  }

  @Get('views-trend')
  async getViewsTrend() {
    return this.adminService.getViewsTrend();
  }

  @Get('top-movies')
  async getTopMovies() {
    return this.adminService.getTopMovies();
  }

  @Get('category-distribution')
  async getCategoryDistribution() {
    return this.adminService.getCategoryDistribution();
  }

  @Get('recent-activities')
  async getRecentActivities() {
    return this.adminService.getRecentActivities();
  }

  @Get('movie/:id')
  async getMovieDetail(@Param('id', ParseIntPipe) movieId: number) {
    return this.adminService.getMovieDetail(movieId);
  }
}
