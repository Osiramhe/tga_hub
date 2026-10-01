import { Controller, Get, Inject, Param } from "@nestjs/common";
import type { CampaignApiResponse, HomepageApiResponse } from "@gah/types";

import { PublicService } from "./public.service";

@Controller("public")
export class PublicController {
  constructor(@Inject(PublicService) private readonly publicService: PublicService) {}

  @Get("homepage/:slug")
  async getHomepage(@Param("slug") slug: string): Promise<HomepageApiResponse> {
    const data = await this.publicService.getHomepage(slug);
    return { success: true, data };
  }

  @Get("campaign/:slug")
  async getCampaign(@Param("slug") slug: string): Promise<CampaignApiResponse> {
    const data = await this.publicService.getCampaign(slug);
    return { success: true, data };
  }
}
