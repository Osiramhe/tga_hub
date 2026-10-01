import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { AdminRoleCode, AdminUserRecord } from "@gah/types";
import * as bcrypt from "bcrypt";

import { AuditService } from "../audit/audit.service";
import { PrismaService } from "../prisma/prisma.service";

import type { CreateAdminUserDto, UpdateAdminUserDto } from "./dto/admin-user.dto";

@Injectable()
export class AdminUsersService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AuditService) private readonly audit: AuditService,
  ) {}

  async list(): Promise<AdminUserRecord[]> {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: { roles: { include: { role: true } } },
    });

    return users.map((user) => this.toRecord(user));
  }

  async create(
    dto: CreateAdminUserDto,
    actorId: string,
    ip?: string | null,
  ): Promise<AdminUserRecord> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException("An admin with this email already exists");
    }

    const role = await this.prisma.role.findUnique({ where: { code: dto.role } });
    if (!role) {
      throw new BadRequestException("Invalid role");
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email,
        displayName: dto.displayName?.trim() || null,
        passwordHash,
        isActive: true,
        roles: { create: { roleId: role.id } },
      },
      include: { roles: { include: { role: true } } },
    });

    await this.audit.write({
      userId: actorId,
      action: "ADMIN_USER_CREATED",
      resource: "admin_user",
      resourceId: user.id,
      metadata: { email, role: dto.role },
      ip,
    });

    return this.toRecord(user);
  }

  async update(
    userId: string,
    dto: UpdateAdminUserDto,
    actorId: string,
    ip?: string | null,
  ): Promise<AdminUserRecord> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { roles: { include: { role: true } } },
    });
    if (!user) {
      throw new NotFoundException("Admin user not found");
    }

    if (dto.role) {
      const role = await this.prisma.role.findUnique({ where: { code: dto.role } });
      if (!role) {
        throw new BadRequestException("Invalid role");
      }
      await this.prisma.userRole.deleteMany({ where: { userId } });
      await this.prisma.userRole.create({ data: { userId, roleId: role.id } });
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        displayName: dto.displayName !== undefined ? dto.displayName?.trim() || null : undefined,
        isActive: dto.isActive !== undefined ? dto.isActive : undefined,
        ...(dto.password ? { passwordHash: await bcrypt.hash(dto.password, 12) } : {}),
      },
      include: { roles: { include: { role: true } } },
    });

    await this.audit.write({
      userId: actorId,
      action: "ADMIN_USER_UPDATED",
      resource: "admin_user",
      resourceId: userId,
      metadata: {
        isActive: dto.isActive,
        role: dto.role,
        passwordReset: Boolean(dto.password),
      },
      ip,
    });

    return this.toRecord(updated);
  }

  private toRecord(user: {
    id: string;
    email: string;
    displayName: string | null;
    isActive: boolean;
    lastLoginAt?: Date | null;
    createdAt: Date;
    roles: { role: { code: string } }[];
  }): AdminUserRecord {
    const roles = user.roles
      .map((entry) => entry.role.code)
      .filter((code): code is AdminRoleCode =>
        ["DASHBOARD_VIEWER", "TECHNICAL_OPERATOR", "TECHNICAL_SUPER_ADMIN"].includes(code),
      );

    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      roles,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      createdAt: user.createdAt.toISOString(),
    };
  }
}
