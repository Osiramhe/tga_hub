import { Inject, Injectable } from "@nestjs/common";
import { type Prisma } from "@prisma/client";
import { createHash } from "node:crypto";

import { PrismaService } from "../prisma/prisma.service";

export type AuditWriteInput = {
  userId?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  status?: "success" | "failure";
  metadata?: Record<string, unknown> | null;
  ip?: string | null;
};

@Injectable()
export class AuditService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  hashIp(ip: string | null | undefined): string | null {
    if (!ip?.trim()) return null;
    return createHash("sha256").update(ip.trim()).digest("hex").slice(0, 32);
  }

  async write(input: AuditWriteInput): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        resource: input.resource,
        resourceId: input.resourceId ?? null,
        status: input.status ?? "success",
        metadata: input.metadata ? (input.metadata as Prisma.InputJsonValue) : undefined,
        ipHash: this.hashIp(input.ip),
      },
    });
  }
}
