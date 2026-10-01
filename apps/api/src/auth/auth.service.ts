import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";

import { PrismaService } from "../prisma/prisma.service";

import type { AuthUser, JwtPayload, RoleCode } from "./auth.types";
import type { LoginDto } from "./dto/login.dto";

@Injectable()
export class AuthService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(JwtService) private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<{ accessToken: string; user: AuthUser }> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: {
        roles: {
          include: { role: true },
        },
      },
    });

    if (!user?.isActive) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException("Invalid credentials");
    }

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
