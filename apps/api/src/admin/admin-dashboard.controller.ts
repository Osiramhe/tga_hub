import { Controller, Get, Inject, Query, UseGuards } from "@nestjs/common";
import type { AdminDashboardResponse, AdminDatePreset } from "@gah/types";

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
    @Query("eventSlug") eventSlug?: string,
    @Query("preset") preset?: AdminDatePreset,
    @Query("start") start?: string,
    @Query("end") end?: string,
  ): Promise<AdminDashboardResponse> {
    const resolvedPreset = preset ?? "last_7_days";
    const { data, dateRange } = await this.dashboardService.getDashboard(
      eventSlug ?? "general-assembly-2026",
      resolvedPreset,
      start,
      end,
    );

    return {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
        generatedAt: new Date().toISOString(),
        dateRange,
        filters: {
          eventSlug: eventSlug ?? "general-assembly-2026",
          preset: resolvedPreset,
          start: start ?? null,
          end: end ?? null,
        },
      },
    };
  }
}
