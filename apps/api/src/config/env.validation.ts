import { validateApiEnv, type ApiEnv } from "@gah/config/env/api";

export function validateRuntimeEnv(runtimeEnv: NodeJS.ProcessEnv): ApiEnv {
  return validateApiEnv({
    APP_ENV: runtimeEnv.APP_ENV,
    NODE_ENV: runtimeEnv.NODE_ENV,
    PORT: runtimeEnv.PORT,
    API_PREFIX: runtimeEnv.API_PREFIX,
    DATABASE_URL: runtimeEnv.DATABASE_URL,
    REDIS_URL: runtimeEnv.REDIS_URL,
    CORS_ORIGIN: runtimeEnv.CORS_ORIGIN,
    JWT_SECRET: runtimeEnv.JWT_SECRET,
    JWT_EXPIRES_IN: runtimeEnv.JWT_EXPIRES_IN,
  });
}
