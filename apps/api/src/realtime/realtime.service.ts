import { Inject, Injectable, Logger } from "@nestjs/common";
import { Observable } from "rxjs";

import { RedisService } from "../redis/redis.service";

import { type HubRealtimeMessage, hubChannel } from "./hub-realtime.types";

@Injectable()
export class RealtimeService {
  private readonly logger = new Logger(RealtimeService.name);

  constructor(@Inject(RedisService) private readonly redisService: RedisService) {}

  async publish(message: HubRealtimeMessage): Promise<boolean> {
    if (!this.redisService.isAvailable()) {
      this.logger.debug(
        `Redis unavailable — skip publish ${message.type} for ${message.eventSlug}`,
      );
      return false;
    }

    try {
      const client = this.redisService.getClient();
      await client.publish(hubChannel(message.eventSlug), JSON.stringify(message));
      return true;
    } catch (error) {
      this.logger.warn(
        `Publish failed: ${error instanceof Error ? error.message : "unknown error"}`,
      );
      return false;
    }
  }

  subscribe(eventSlug: string): Observable<MessageEvent> {
    return new Observable((observer) => {
      if (!this.redisService.isAvailable()) {
        observer.complete();
        return;
      }

      const subscriber = this.redisService.getClient().duplicate();
      const channel = hubChannel(eventSlug);

      const onMessage = (_channel: string, message: string) => {
        observer.next({ data: message } as MessageEvent);
      };

      subscriber.subscribe(channel).catch(() => {
        observer.complete();
      });
      subscriber.on("message", onMessage);

      const teardown = () => {
        subscriber.off("message", onMessage);
        void subscriber.unsubscribe(channel).finally(() => {
          void subscriber.quit().catch(() => undefined);
        });
      };

      return teardown;
    });
  }
}
