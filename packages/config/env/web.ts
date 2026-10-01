import { z } from "zod";

const appEnvSchema = z.enum(["development", "staging", "production"]);

const webEnvSchema = z.object({
  APP_ENV: appEnvSchema,
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("General Assembly Hub"),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_API_URL: z.string().url(),
  /** Official General Assembly registration provider (hand-off from /register). */
  NEXT_PUBLIC_REGISTRATION_URL: z.string().url().optional(),
});

export type WebEnv = z.infer<typeof webEnvSchema>;

export { webEnvSchema };
