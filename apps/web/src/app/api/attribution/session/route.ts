import { NextResponse } from "next/server";

import { getCampaignAttribution } from "@/lib/attribution/get-campaign-attribution";

export async function GET() {
  const attribution = await getCampaignAttribution();
  return NextResponse.json({ success: true, data: attribution });
}
