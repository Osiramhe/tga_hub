import { z } from "zod";

const appEnvSchema = z.enum(["development", "staging", "production"]);

const apiEnvSchema = z.object({
  APP_ENV: appEnvSchema,
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().min(1).default("api/v1"),
  DATABASE_URL: z.string().url().startsWith("mysql://"),
  REDIS_URL: z.string().url().startsWith("redis://"),
  CORS_ORIGIN: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().min(1).default("7d"),
});

export type ApiEnv = z.infer<typeof apiEnvSchema>;

export function validateApiEnv(runtimeEnv: Record<string, string | undefined>): ApiEnv {
  const parsed = apiEnvSchema.safeParse(runtimeEnv);

  if (!parsed.success) {
    console.error("❌ Invalid environment variables:");
    console.error(parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables");
  }

  return parsed.data;
}

export { apiEnvSchema };
