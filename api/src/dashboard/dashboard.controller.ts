import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('admin/dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  stats() {
    return this.dashboardService.getStats();
  }

  @Get('views-over-time')
  viewsOverTime(@Query('days') days?: string) {
    return this.dashboardService.getViewsOverTime(days ? Number(days) : undefined);
  }

  @Get('views-per-post')
  viewsPerPost() {
    return this.dashboardService.getViewsPerPost();
  }
}
