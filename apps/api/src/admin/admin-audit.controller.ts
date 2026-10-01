import { Controller, Get, Inject, Query, UseGuards } from "@nestjs/common";
import type { AdminAuditListResponse } from "@gah/types";

import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { AdminAuditService } from "./admin-audit.service";

@Controller("admin/audit")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminAuditController {
  constructor(@Inject(AdminAuditService) private readonly auditService: AdminAuditService) {}

  @Get()
  @Roles("TECHNICAL_SUPER_ADMIN", "TECHNICAL_OPERATOR")
  async list(
    @Query("page") pageRaw?: string,
    @Query("pageSize") pageSizeRaw?: string,
    @Query("action") action?: string,
    @Query("resource") resource?: string,
    @Query("userId") userId?: string,
  ): Promise<AdminAuditListResponse> {
    const page = Math.max(1, Number(pageRaw) || 1);
    const pageSize = Math.min(100, Math.max(10, Number(pageSizeRaw) || 25));

    const { items, total } = await this.auditService.list({
      page,
      pageSize,
      action,
      resource,
      userId,
    });

    return {
      success: true,
      data: { items, total, page, pageSize },
    };
  }
}
