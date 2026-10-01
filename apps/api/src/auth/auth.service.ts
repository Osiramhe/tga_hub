import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";

import type { AuthUser, JwtPayload, RoleCode } from "./auth.types";
import type { LoginDto } from "./dto/login.dto";

const LOGIN_WINDOW_MS = 60_000;
const LOGIN_MAX_ATTEMPTS = 10;

@Injectable()
export class AuthService {
  private readonly loginAttempts = new Map<string, number[]>();

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwtService: JwtService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  private assertLoginRateLimit(key: string): void {
    const now = Date.now();
    const windowStart = now - LOGIN_WINDOW_MS;
    const prev = this.loginAttempts.get(key) ?? [];
    const recent = prev.filter((t) => t >= windowStart);
    if (recent.length >= LOGIN_MAX_ATTEMPTS) {
      throw new HttpException(
        "Too many login attempts. Please wait a moment.",
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    recent.push(now);
    this.loginAttempts.set(key, recent);
  }

  async login(dto: LoginDto, ip?: string | null): Promise<{ accessToken: string; user: AuthUser }> {
    this.assertLoginRateLimit(`${dto.email.toLowerCase()}:${ip ?? "unknown"}`);

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: {
        roles: {
          include: { role: true },
        },
      },
    });

    if (!user?.isActive) {
      await this.audit.write({
        action: "ADMIN_LOGIN_FAILED",
        resource: "auth",
        status: "failure",
        metadata: { email: dto.email.toLowerCase(), reason: "inactive_or_missing" },
        ip,
      });
      throw new UnauthorizedException("Invalid credentials");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      await this.audit.write({
        userId: user.id,
        action: "ADMIN_LOGIN_FAILED",
        resource: "auth",
        status: "failure",
        metadata: { email: user.email },
        ip,
      });
      throw new UnauthorizedException("Invalid credentials");
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await this.audit.write({
      userId: user.id,
      action: "ADMIN_LOGIN",
      resource: "auth",
      resourceId: user.id,
      ip,
    });

    const roles = user.roles
      .map((entry) => entry.role.code)
      .filter((code): code is RoleCode =>
        ["DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN"].includes(code),
      );

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      roles,
    };

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      roles,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return { accessToken, user: authUser };
  }

  async getProfile(userId: string): Promise<AuthUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: { include: { role: true } },
      },
    });

    if (!user?.isActive) {
      throw new UnauthorizedException("User not found");
    }

    const roles = user.roles
      .map((entry) => entry.role.code)
      .filter((code): code is RoleCode =>
        ["DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN"].includes(code),
      );

    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      roles,
    };
  }
}
