import { Controller, Get, Inject, Param, Sse } from "@nestjs/common";
import type { Observable } from "rxjs";

import { RealtimeService } from "../realtime/realtime.service";

@Controller("public/hub")
export class PublicHubStreamController {
  constructor(@Inject(RealtimeService) private readonly realtime: RealtimeService) {}

  @Get("stream/:slug")
  @Sse()
  stream(@Param("slug") slug: string): Observable<MessageEvent> {
    return this.realtime.subscribe(slug);
  }
}
