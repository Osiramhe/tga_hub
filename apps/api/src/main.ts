import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";
import { validateRuntimeEnv } from "./config/env.validation";

async function bootstrap() {
  const env = validateRuntimeEnv(process.env);
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix(env.API_PREFIX);
  app.enableCors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  });

  await app.listen(env.PORT);

  Logger.log(
    `API running on http://localhost:${env.PORT}/${env.API_PREFIX} [${env.APP_ENV}]`,
    "Bootstrap",
  );
}

bootstrap();
