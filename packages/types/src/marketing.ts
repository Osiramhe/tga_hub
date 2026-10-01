import type { ApiResponse } from "./common";

export const MARKETING_CAMPAIGN_STATUSES = ["DRAFT", "ACTIVE", "PAUSED", "COMPLETED"] as const;
export type MarketingCampaignStatus = (typeof MARKETING_CAMPAIGN_STATUSES)[number];

export const TRACKING_LINK_STATUSES = ["ACTIVE", "INACTIVE"] as const;
export type TrackingLinkStatus = (typeof TRACKING_LINK_STATUSES)[number];

export const QR_CODE_STATUSES = ["ACTIVE", "INACTIVE"] as const;

export interface MarketingCampaignRecord {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  status: MarketingCampaignStatus;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignSourceRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: string;
  sortOrder: number;
}

export interface CampaignChannelRecord {
  id: string;
  code: string;
  name: string;
  description: string | null;
  status: string;
  sortOrder: number;
}

export interface MediaPartnerRecord {
  id: string;
  name: string;
  description: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  status: string;
}

export interface CampaignAssetRecord {
  id: string;
  marketingCampaignId: string;
  name: string;
  assetType: string;
  destinationUrl: string | null;
  status: string;
  sourceId: string | null;
  channelId: string | null;
  mediaPartnerId: string | null;
}

export interface TrackingLinkRecord {
  id: string;
  slug: string;
  publicPath: string;
  marketingCampaignId: string;
  destinationUrl: string;
  status: TrackingLinkStatus;
  visitCount: number;
  sourceId: string | null;
  channelId: string | null;
  mediaPartnerId: string | null;
  campaignAssetId: string | null;
  createdAt: string;
}

export interface TrackingLinkStats {
  visits: number;
  uniqueVisitors: number;
  registrationStarts: number;
  registrations: number;
  watchClicks: number;
  shareActions: number;
}

export interface QrCodeRecord {
  id: string;
  name: string;
  trackingLinkId: string;
  status: string;
  scanCount: number;
  publicGoUrl: string;
  createdAt: string;
}

export type MarketingCampaignListResponse = ApiResponse<MarketingCampaignRecord[]>;
export type TrackingLinkListResponse = ApiResponse<TrackingLinkRecord[]>;
export type TrackingLinkStatsResponse = ApiResponse<TrackingLinkStats>;
