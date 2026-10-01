import { BadRequestException, Body, Controller, Inject, Post, Req } from "@nestjs/common";
import type { SubmitRegistrationResponse } from "@gah/types";
import type { Request } from "express";

import { submitRegistrationSchema } from "./dto/submit-registration.dto";
import { RegistrationsService } from "./registrations.service";

@Controller("public/registrations")
export class RegistrationsController {
  constructor(@Inject(RegistrationsService) private readonly registrations: RegistrationsService) {}

  @Post()
  async submit(@Body() body: unknown, @Req() req: Request): Promise<SubmitRegistrationResponse> {
    const parsed = submitRegistrationSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues[0]?.message ?? "Invalid registration data");
    }

    const ipKey =
      (typeof req.headers["x-forwarded-for"] === "string"
        ? req.headers["x-forwarded-for"].split(",")[0]?.trim()
        : req.ip) ?? "unknown";

    const data = await this.registrations.submit(parsed.data, ipKey);
    return { success: true, data };
  }
}
