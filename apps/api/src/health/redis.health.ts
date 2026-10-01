import { Inject, Injectable } from "@nestjs/common";
import { HealthIndicator, type HealthIndicatorResult, HealthCheckError } from "@nestjs/terminus";

import { RedisService } from "../redis/redis.service";

@Injectable()
export class RedisHealthIndicator extends HealthIndicator {
  constructor(@Inject(RedisService) private readonly redis: RedisService) {
    super();
  }

  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      const pong = await this.redis.ping();
      const isHealthy = pong === "PONG";
      if (!isHealthy) {
        throw new Error("Unexpected Redis ping response");
      }
      return this.getStatus(key, true);
    } catch (error) {
      throw new HealthCheckError("Redis check failed", this.getStatus(key, false, { error }));
    }
  }
}
