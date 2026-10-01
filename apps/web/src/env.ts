import { webEnvSchema, type WebEnv } from "@gah/config/env/web";

function parseWebEnv(runtimeEnv: Record<string, string | undefined>): WebEnv {
  const parsed = webEnvSchema.safeParse(runtimeEnv);

  if (!parsed.success) {
    console.error("❌ Invalid environment variables:");
    console.error(parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables");
  }

  return parsed.data;
}

export const env = parseWebEnv({
  APP_ENV: process.env.APP_ENV ?? process.env.NODE_ENV ?? "development",
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_REGISTRATION_URL: process.env.NEXT_PUBLIC_REGISTRATION_URL,
});
