import { Module } from "@nestjs/common";

import { AuditModule } from "../audit/audit.module";
import { AuthModule } from "../auth/auth.module";
import { RealtimeModule } from "../realtime/realtime.module";

import { AdminAuditController } from "./admin-audit.controller";
import { AdminAuditService } from "./admin-audit.service";
import { AdminAuthController } from "./admin-auth.controller";
import { AdminDashboardController } from "./admin-dashboard.controller";
import { AdminDashboardService } from "./admin-dashboard.service";
import { AdminEventController } from "./admin-event.controller";
import { AdminEventService } from "./admin-event.service";
import { AdminUsersController } from "./admin-users.controller";
import { AdminUsersService } from "./admin-users.service";
import { AdminProgrammeController } from "./admin-programme.controller";
import { AdminProgrammeService } from "./admin-programme.service";
import { AdminGuestsController } from "./admin-guests.controller";
import { AdminGuestsService } from "./admin-guests.service";
import { AdminLogisticsController } from "./admin-logistics.controller";
import { AdminLogisticsService } from "./admin-logistics.service";
import { AdminLiveUpdatesController } from "./admin-live-updates.controller";
import { AdminLiveUpdatesService } from "./admin-live-updates.service";
import { AdminMarketingController } from "./admin-marketing.controller";
import { AdminMarketingService } from "./admin-marketing.service";
import { AdminAnalyticsController } from "./admin-analytics.controller";
import { AdminAnalyticsService } from "./admin-analytics.service";
import { AdminAnalyticsFiltersService } from "./admin-analytics-filters";
import { AdminRegistrationsController } from "./admin-registrations.controller";
import { AdminRegistrationsService } from "./admin-registrations.service";

@Module({
  imports: [AuthModule, RealtimeModule, AuditModule],
  controllers: [
    AdminAuthController,
    AdminDashboardController,
    AdminAuditController,
    AdminUsersController,
    AdminEventController,
    AdminProgrammeController,
    AdminGuestsController,
    AdminLogisticsController,
    AdminLiveUpdatesController,
    AdminMarketingController,
    AdminAnalyticsController,
    AdminRegistrationsController,
  ],
  providers: [
    AdminEventService,
    AdminDashboardService,
    AdminAuditService,
    AdminUsersService,
    AdminProgrammeService,
    AdminGuestsService,
    AdminLogisticsService,
    AdminLiveUpdatesService,
    AdminMarketingService,
    AdminAnalyticsService,
    AdminAnalyticsFiltersService,
    AdminRegistrationsService,
  ],
})
export class AdminModule {}
