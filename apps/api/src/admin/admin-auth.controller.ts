import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Inject,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import type { ApiResponse } from "@gah/types";
import type { Request } from "express";

import type { AuthUser } from "../auth/auth.types";
import { AuthService } from "../auth/auth.service";
import { AuditService } from "../audit/audit.service";
import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { loginSchema, type LoginDto } from "../auth/dto/login.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";

type LoginResponse = ApiResponse<{ accessToken: string; user: AuthUser }>;
type MeResponse = ApiResponse<AuthUser>;

@Controller("admin/auth")
export class AdminAuthController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  @Post("login")
  async login(@Body() body: LoginDto, @Req() req: Request): Promise<LoginResponse> {
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }

    const data = await this.authService.login(parsed.data, req.ip);
    return { success: true, data };
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  async me(@CurrentUser() user: AuthUser): Promise<MeResponse> {
    const profile = await this.authService.getProfile(user.id);
    return { success: true, data: profile };
  }

  @Post("logout")
  @UseGuards(JwtAuthGuard)
  async logout(@CurrentUser() user: AuthUser, @Req() req: Request): Promise<ApiResponse<null>> {
    await this.audit.write({
      userId: user.id,
      action: "ADMIN_LOGOUT",
      resource: "auth",
      resourceId: user.id,
      ip: req.ip,
    });
    return { success: true, data: null };
  }
}
