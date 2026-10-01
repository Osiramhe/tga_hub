import { Controller, Get, Inject } from "@nestjs/common";
import { HealthCheck, HealthCheckService } from "@nestjs/terminus";
import type { HealthCheckResponse } from "@gah/types";

import { validateRuntimeEnv } from "../config/env.validation";

import { PrismaHealthIndicator } from "./prisma.health";
import { RedisHealthIndicator } from "./redis.health";

@Controller("health")
export class HealthController {
  constructor(
    @Inject(HealthCheckService) private readonly health: HealthCheckService,
    @Inject(PrismaHealthIndicator) private readonly prismaHealth: PrismaHealthIndicator,
    @Inject(RedisHealthIndicator) private readonly redisHealth: RedisHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  async check(): Promise<{ success: true; data: HealthCheckResponse }> {
    const env = validateRuntimeEnv(process.env);
    const result = await this.health.check([
      () => this.prismaHealth.isHealthy("database"),
      () => this.redisHealth.isHealthy("redis"),
    ]);

    const databaseUp = result.details?.database?.status === "up";
    const redisUp = result.details?.redis?.status === "up";

    return {
      success: true,
      data: {
        status: databaseUp && redisUp ? "ok" : "degraded",
        service: "gah-api",
        version: "0.1.0",
        environment: env.APP_ENV,
        timestamp: new Date().toISOString(),
        checks: {
          database: databaseUp ? "up" : "down",
          redis: redisUp ? "up" : "down",
        },
      },
    };
  }
}
