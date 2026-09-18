import { Controller, Get, Param } from "@nestjs/common";
import type { HomepageApiResponse } from "@gah/types";

import { type PublicService } from "./public.service";

@Controller("public")
export class PublicController {
  constructor(private readonly publicService: PublicService) {}

  @Get("homepage/:slug")
  async getHomepage(@Param("slug") slug: string): Promise<HomepageApiResponse> {
    const data = await this.publicService.getHomepage(slug);
    return { success: true, data };
  }
}
