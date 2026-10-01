import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { HealthModule } from "./health/health.module";
import { PrismaModule } from "./prisma/prisma.module";
import { AttributionModule } from "./attribution/attribution.module";
import { InvitesModule } from "./invites/invites.module";
import { PublicModule } from "./public/public.module";
import { RedisModule } from "./redis/redis.module";
import { AuthModule } from "./auth/auth.module";
import { AdminModule } from "./admin/admin.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", `.env.${process.env.APP_ENV ?? "development"}`, ".env"],
    }),
    PrismaModule,
    RedisModule,
    HealthModule,
    PublicModule,
    AttributionModule,
    InvitesModule,
    AuthModule,
    AdminModule,
  ],
})
export class AppModule {}
