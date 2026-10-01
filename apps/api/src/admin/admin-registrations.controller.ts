import {
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import type { AdminRegistrationListResponse } from "@gah/types";
import type { Request, Response } from "express";

import type { AuthUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import {
  AdminRegistrationsService,
  type RegistrationListQuery,
} from "./admin-registrations.service";
import { registrationPiiAccess } from "./admin-pii";

@Controller("admin/registrations")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminRegistrationsController {
  constructor(
    @Inject(AdminRegistrationsService) private readonly registrations: AdminRegistrationsService,
  ) {}

  @Get()
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async list(
    @CurrentUser() user: AuthUser,
    @Query() query: RegistrationListQuery,
  ): Promise<AdminRegistrationListResponse> {
    return { success: true, data: await this.registrations.list(user, query) };
  }

  @Get("export")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async export(
    @CurrentUser() user: AuthUser,
    @Query() query: RegistrationListQuery,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const access = registrationPiiAccess(user.roles);
    if (access === "none") {
      throw new ForbiddenException();
    }

    const { csv, rowCount } = await this.registrations.exportCsv(user, query, req.ip);
    const filename = `registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("X-Export-Row-Count", String(rowCount));
    res.send(csv);
  }
}
