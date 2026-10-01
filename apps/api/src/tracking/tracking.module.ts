import { Module } from "@nestjs/common";

import { AttributionModule } from "../attribution/attribution.module";

import { PublicTrackingController } from "./public-tracking.controller";
import { TrackingRedirectService } from "./tracking-redirect.service";

@Module({
  imports: [AttributionModule],
  controllers: [PublicTrackingController],
  providers: [TrackingRedirectService],
  exports: [TrackingRedirectService],
})
export class TrackingModule {}
