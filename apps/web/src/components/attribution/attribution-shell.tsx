"use client";

import type { CampaignAttribution } from "@gah/types";
import type { ReactNode } from "react";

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
      {children}
    </AttributionProvider>
  );
}
