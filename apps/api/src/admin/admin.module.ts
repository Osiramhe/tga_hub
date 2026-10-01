import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module";

import { AdminEventController } from "./admin-event.controller";
import { AdminEventService } from "./admin-event.service";

@Module({
  imports: [AuthModule],
  controllers: [AdminEventController],
  providers: [AdminEventService],
})
export class AdminModule {}
