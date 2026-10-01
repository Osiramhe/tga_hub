"use client";

import type { CampaignAttribution } from "@gah/types";
import type { ReactNode } from "react";

import { InviteOpenTracker } from "@/components/invite/invite-open-tracker";

import { AttributionCapture } from "./attribution-capture";
import { AttributionProvider } from "./attribution-provider";

export function AttributionShell({
  initialAttribution,
  children,
}: {
  initialAttribution: CampaignAttribution | null;
  children: ReactNode;
}) {
  return (
    <AttributionProvider initialAttribution={initialAttribution}>
      <AttributionCapture />
      <InviteOpenTracker />
      {children}
    </AttributionProvider>
  );
}
