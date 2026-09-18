import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { HealthModule } from "./health/health.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PublicModule } from "./public/public.module";
import { RedisModule } from "./redis/redis.module";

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
  ],
})
export class AppModule {}
