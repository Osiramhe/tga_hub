CREATE TABLE `marketing_campaigns` (
  `id` VARCHAR(191) NOT NULL,
  `eventId` VARCHAR(191) NULL,
  `slug` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
  `startsAt` DATETIME(3) NULL,
  `endsAt` DATETIME(3) NULL,
  `createdById` VARCHAR(191) NULL,
  `updatedById` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `marketing_campaigns_slug_key`(`slug`),
  INDEX `marketing_campaigns_status_idx`(`status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `campaign_sources` (
  `id` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVE',
  `sortOrder` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `campaign_sources_code_key`(`code`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `campaign_channels` (
  `id` VARCHAR(191) NOT NULL,
  `code` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVE',
  `sortOrder` INT NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `campaign_channels_code_key`(`code`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `media_partners` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `description` TEXT NULL,
  `contactEmail` VARCHAR(191) NULL,
  `contactPhone` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVE',
  `createdById` VARCHAR(191) NULL,
  `updatedById` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `media_partners_status_idx`(`status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `campaign_assets` (
  `id` VARCHAR(191) NOT NULL,
  `marketingCampaignId` VARCHAR(191) NOT NULL,
  `sourceId` VARCHAR(191) NULL,
  `channelId` VARCHAR(191) NULL,
  `mediaPartnerId` VARCHAR(191) NULL,
  `name` VARCHAR(191) NOT NULL,
  `assetType` VARCHAR(191) NOT NULL,
  `destinationUrl` TEXT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
  `startsAt` DATETIME(3) NULL,
  `endsAt` DATETIME(3) NULL,
  `createdById` VARCHAR(191) NULL,
  `updatedById` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `campaign_assets_marketingCampaignId_idx`(`marketingCampaignId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `tracking_links` (
  `id` VARCHAR(191) NOT NULL,
  `slug` VARCHAR(191) NOT NULL,
  `marketingCampaignId` VARCHAR(191) NOT NULL,
  `sourceId` VARCHAR(191) NULL,
  `channelId` VARCHAR(191) NULL,
  `mediaPartnerId` VARCHAR(191) NULL,
  `campaignAssetId` VARCHAR(191) NULL,
  `destinationUrl` TEXT NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVE',
  `visitCount` INT NOT NULL DEFAULT 0,
  `utmSource` VARCHAR(191) NULL,
  `utmMedium` VARCHAR(191) NULL,
  `utmCampaign` VARCHAR(191) NULL,
  `utmContent` VARCHAR(191) NULL,
  `createdById` VARCHAR(191) NULL,
  `updatedById` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `tracking_links_slug_key`(`slug`),
  INDEX `tracking_links_marketingCampaignId_status_idx`(`marketingCampaignId`, `status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `tracking_link_visits` (
  `id` VARCHAR(191) NOT NULL,
  `trackingLinkId` VARCHAR(191) NOT NULL,
  `sessionToken` VARCHAR(191) NULL,
  `ipHash` VARCHAR(64) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  INDEX `tracking_link_visits_trackingLinkId_idx`(`trackingLinkId`),
  INDEX `tracking_link_visits_sessionToken_idx`(`sessionToken`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `qr_codes` (
  `id` VARCHAR(191) NOT NULL,
  `name` VARCHAR(191) NOT NULL,
  `trackingLinkId` VARCHAR(191) NOT NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'ACTIVE',
  `scanCount` INT NOT NULL DEFAULT 0,
  `createdById` VARCHAR(191) NULL,
  `updatedById` VARCHAR(191) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `qr_codes_trackingLinkId_idx`(`trackingLinkId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `attribution_sessions`
  ADD COLUMN `trackingLinkId` VARCHAR(191) NULL,
  ADD COLUMN `sourceId` VARCHAR(191) NULL,
  ADD COLUMN `channelId` VARCHAR(191) NULL,
  ADD COLUMN `mediaPartnerId` VARCHAR(191) NULL,
  ADD COLUMN `campaignAssetId` VARCHAR(191) NULL;

ALTER TABLE `registrations` ADD COLUMN `trackingLinkId` VARCHAR(191) NULL;
CREATE INDEX `registrations_trackingLinkId_idx` ON `registrations`(`trackingLinkId`);

ALTER TABLE `marketing_campaigns`
  ADD CONSTRAINT `marketing_campaigns_eventId_fkey`
  FOREIGN KEY (`eventId`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `campaign_assets`
  ADD CONSTRAINT `campaign_assets_marketingCampaignId_fkey`
  FOREIGN KEY (`marketingCampaignId`) REFERENCES `marketing_campaigns`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `campaign_assets_sourceId_fkey`
  FOREIGN KEY (`sourceId`) REFERENCES `campaign_sources`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `campaign_assets_channelId_fkey`
  FOREIGN KEY (`channelId`) REFERENCES `campaign_channels`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `campaign_assets_mediaPartnerId_fkey`
  FOREIGN KEY (`mediaPartnerId`) REFERENCES `media_partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `tracking_links`
  ADD CONSTRAINT `tracking_links_marketingCampaignId_fkey`
  FOREIGN KEY (`marketingCampaignId`) REFERENCES `marketing_campaigns`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `tracking_links_sourceId_fkey`
  FOREIGN KEY (`sourceId`) REFERENCES `campaign_sources`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `tracking_links_channelId_fkey`
  FOREIGN KEY (`channelId`) REFERENCES `campaign_channels`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `tracking_links_mediaPartnerId_fkey`
  FOREIGN KEY (`mediaPartnerId`) REFERENCES `media_partners`(`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `tracking_links_campaignAssetId_fkey`
  FOREIGN KEY (`campaignAssetId`) REFERENCES `campaign_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `tracking_link_visits`
  ADD CONSTRAINT `tracking_link_visits_trackingLinkId_fkey`
  FOREIGN KEY (`trackingLinkId`) REFERENCES `tracking_links`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `qr_codes`
  ADD CONSTRAINT `qr_codes_trackingLinkId_fkey`
  FOREIGN KEY (`trackingLinkId`) REFERENCES `tracking_links`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
