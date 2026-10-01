import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from "@nestjs/common";
import Redis from "ioredis";

import { validateRuntimeEnv } from "../config/env.validation";

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private connected = false;

  async onModuleInit() {
    const env = validateRuntimeEnv(process.env);
    const client = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      retryStrategy: () => null,
    });

    client.on("error", (error: Error) => {
      if (this.connected) {
        this.logger.warn(`Redis error: ${error.message}`);
      }
    });

    try {
      await client.connect();
      this.client = client;
      this.connected = true;
      this.logger.log("Connected to Redis");
    } catch (error) {
      await client.quit().catch(() => undefined);
      this.logger.warn(
        `Redis unavailable (${error instanceof Error ? error.message : "connection failed"}) — API will run without Redis`,
      );
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
      this.logger.log("Disconnected from Redis");
    }
  }

  isAvailable(): boolean {
    return this.connected && this.client !== null;
  }

  getClient(): Redis {
    if (!this.client) {
      throw new Error("Redis is not available");
    }
    return this.client;
  }

  async ping(): Promise<string> {
    if (!this.client) {
      throw new Error("Redis is not available");
    }
    return this.client.ping();
  }
}
