import type { ApiResponse } from "./common";

/** Health check response from the API */
export interface HealthCheckResponse {
  status: "ok" | "degraded" | "down";
  service: string;
  version: string;
  environment: string;
  timestamp: string;
  checks: {
    database: "up" | "down";
    redis: "up" | "down";
  };
}

export type HealthCheckApiResponse = ApiResponse<HealthCheckResponse>;
