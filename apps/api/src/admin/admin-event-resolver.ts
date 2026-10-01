import { NotFoundException } from "@nestjs/common";

import type { PrismaService } from "../prisma/prisma.service";

export async function resolveEventId(
  prisma: PrismaService,
  slug: string,
): Promise<{ id: string; slug: string }> {
  const event = await prisma.event.findUnique({
    where: { slug },
    select: { id: true, slug: true },
  });
  if (!event) {
    throw new NotFoundException(`Event "${slug}" not found`);
  }
  return event;
}
