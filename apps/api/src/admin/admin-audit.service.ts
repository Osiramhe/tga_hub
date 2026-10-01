import { Inject, Injectable } from "@nestjs/common";
import type { AdminAuditEntry } from "@gah/types";

import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AdminAuditService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(params: {
    page: number;
    pageSize: number;
    action?: string;
    resource?: string;
    userId?: string;
  }): Promise<{ items: AdminAuditEntry[]; total: number }> {
    const where = {
      ...(params.action ? { action: params.action } : {}),
      ...(params.resource ? { resource: params.resource } : {}),
      ...(params.userId ? { userId: params.userId } : {}),
    };

    const [rows, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    const userIds = [...new Set(rows.map((r) => r.userId).filter(Boolean))] as string[];
    const users =
      userIds.length > 0
        ? await this.prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, email: true },
          })
        : [];
    const emailById = new Map(users.map((u) => [u.id, u.email]));

    const items: AdminAuditEntry[] = rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      actorEmail: row.userId ? (emailById.get(row.userId) ?? null) : null,
      action: row.action,
      resource: row.resource,
      resourceId: row.resourceId,
      metadata: (row.metadata as Record<string, unknown> | null) ?? null,
      createdAt: row.createdAt.toISOString(),
    }));

    return { items, total };
  }
}
