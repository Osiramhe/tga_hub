import { Module } from "@nestjs/common";

import { RealtimeModule } from "../realtime/realtime.module";

import { PublicController } from "./public.controller";
import { PublicHubStreamController } from "./public-hub-stream.controller";
import { PublicService } from "./public.service";

@Module({
  imports: [RealtimeModule],
  controllers: [PublicController, PublicHubStreamController],
  providers: [PublicService],
})
export class PublicModule {}
