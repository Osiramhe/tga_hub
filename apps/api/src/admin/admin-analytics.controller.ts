import { Controller, Get, Inject, Query, UseGuards } from "@nestjs/common";
import type {
  AdminDeviceAnalyticsData,
  AdminGeoAnalyticsData,
  AdminRegistrationAnalyticsResponse,
  AdminSourceAnalyticsResponse,
  AdminTrafficAnalyticsResponse,
  ApiResponse,
} from "@gah/types";

import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { AdminAnalyticsFiltersService } from "./admin-analytics-filters";
import { AdminAnalyticsService } from "./admin-analytics.service";

@Controller("admin/analytics")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminAnalyticsController {
  constructor(
    @Inject(AdminAnalyticsService) private readonly analytics: AdminAnalyticsService,
    @Inject(AdminAnalyticsFiltersService) private readonly filters: AdminAnalyticsFiltersService,
  ) {}

  @Get("traffic")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async traffic(
    @Query("eventSlug") eventSlug?: string,
    @Query() query?: Record<string, string | undefined>,
  ): Promise<AdminTrafficAnalyticsResponse> {
    const slug = eventSlug ?? "general-assembly-2026";
    const { data, filters } = await this.analytics.getTraffic(slug, query ?? {});
    return {
      success: true,
      data,
      meta: { timestamp: new Date().toISOString(), filters: this.filters.toMeta(filters) },
    };
  }

  @Get("registration")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async registration(
    @Query("eventSlug") eventSlug?: string,
    @Query() query?: Record<string, string | undefined>,
  ): Promise<AdminRegistrationAnalyticsResponse> {
    const slug = eventSlug ?? "general-assembly-2026";
    const { data, filters } = await this.analytics.getRegistrationAnalytics(slug, query ?? {});
    return {
      success: true,
      data,
      meta: { timestamp: new Date().toISOString(), filters: this.filters.toMeta(filters) },
    };
  }

  @Get("sources")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async sources(
    @Query("eventSlug") eventSlug?: string,
    @Query("dimension") dimension?: string,
    @Query() query?: Record<string, string | undefined>,
  ): Promise<AdminSourceAnalyticsResponse> {
    const slug = eventSlug ?? "general-assembly-2026";
    const dim =
      dimension === "channel" ||
      dimension === "campaign" ||
      dimension === "mediaPartner" ||
      dimension === "asset"
        ? dimension
        : "source";
    const { data, filters } = await this.analytics.getSourceBreakdown(slug, query ?? {}, dim);
    return {
      success: true,
      data,
      meta: { timestamp: new Date().toISOString(), filters: this.filters.toMeta(filters) },
    };
  }

  @Get("devices")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async devices(
    @Query("eventSlug") eventSlug?: string,
    @Query() query?: Record<string, string | undefined>,
  ): Promise<ApiResponse<AdminDeviceAnalyticsData>> {
    const slug = eventSlug ?? "general-assembly-2026";
    const { data, filters } = await this.analytics.getDeviceAnalytics(slug, query ?? {});
    return {
      success: true,
      data,
      meta: { timestamp: new Date().toISOString() },
    };
  }

  @Get("geo")
  @Roles("DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async geo(): Promise<ApiResponse<AdminGeoAnalyticsData>> {
    return { success: true, data: this.analytics.getGeoAnalytics() };
  }
}
