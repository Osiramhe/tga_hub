import { Controller, Get, Inject, Query, UseGuards } from "@nestjs/common";
import type { AdminDashboardResponse } from "@gah/types";

import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { AdminDashboardService } from "./admin-dashboard.service";

@Controller("admin/dashboard")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminDashboardController {
  constructor(
    @Inject(AdminDashboardService) private readonly dashboardService: AdminDashboardService,
  ) {}

  @Get("overview")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async overview(
    @Query() query: Record<string, string | undefined>,
  ): Promise<AdminDashboardResponse> {
    const eventSlug = query.eventSlug ?? "general-assembly-2026";
    const { data, dateRange, filterMeta } = await this.dashboardService.getDashboard(
      eventSlug,
      query,
    );

    return {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        generatedAt: new Date().toISOString(),
        dateRange,
        filters: {
          eventSlug,
          ...filterMeta,
        },
      },
    };
  }
}
