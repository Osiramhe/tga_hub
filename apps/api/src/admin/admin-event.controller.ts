import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Put,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { Request } from "express";
import type { CampaignApiResponse } from "@gah/types";

import type { AuthUser } from "../auth/auth.types";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";

import { AdminEventService } from "./admin-event.service";
import { updateEventSchema, type UpdateEventDto } from "./dto/update-event.dto";

@Controller("admin/event")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminEventController {
  constructor(@Inject(AdminEventService) private readonly adminEventService: AdminEventService) {}

  @Get(":slug")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN", "DASHBOARD_VIEWER")
  async getEvent(@Param("slug") slug: string): Promise<CampaignApiResponse> {
    const data = await this.adminEventService.getEvent(slug);
    return { success: true, data };
  }

  @Put(":slug")
  @Roles("TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN")
  async updateEvent(
    @Param("slug") slug: string,
    @Body() body: UpdateEventDto,
    @CurrentUser() user: AuthUser | undefined,
    @Req() req: Request,
  ): Promise<CampaignApiResponse> {
    const parsed = updateEventSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    if (!user) {
      throw new BadRequestException("Authenticated user required");
    }

    const data = await this.adminEventService.updateEvent(slug, parsed.data, user, req.ip);
    return { success: true, data };
  }
}
