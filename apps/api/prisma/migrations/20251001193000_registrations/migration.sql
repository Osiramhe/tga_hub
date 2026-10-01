-- Hub registration records + event registration settings
ALTER TABLE `events`
  ADD COLUMN `registrationMode` VARCHAR(191) NOT NULL DEFAULT 'HUB',
  ADD COLUMN `registrationActive` BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN `registrationFormConfig` JSON NULL;

CREATE TABLE `registrations` (
  `id` VARCHAR(191) NOT NULL,
  `eventId` VARCHAR(191) NOT NULL,
  `fullName` VARCHAR(191) NOT NULL,
  `phone` VARCHAR(191) NOT NULL,
  `phoneNormalized` VARCHAR(191) NOT NULL,
  `email` VARCHAR(191) NULL,
  `state` VARCHAR(191) NULL,
  `city` VARCHAR(191) NULL,
  `selfReportedSource` VARCHAR(191) NULL,
  `visitorId` VARCHAR(191) NULL,
  `sessionId` VARCHAR(191) NULL,
  `source` VARCHAR(191) NULL,
  `channel` VARCHAR(191) NULL,
  `campaignId` VARCHAR(191) NULL,
  `mediaPartnerId` VARCHAR(191) NULL,
  `campaignAssetId` VARCHAR(191) NULL,
  `utmSource` VARCHAR(191) NULL,
  `utmMedium` VARCHAR(191) NULL,
  `utmCampaign` VARCHAR(191) NULL,
  `utmContent` VARCHAR(191) NULL,
  `utmTerm` VARCHAR(191) NULL,
  `status` VARCHAR(191) NOT NULL DEFAULT 'confirmed',
  `registeredAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,

  UNIQUE INDEX `registrations_eventId_phoneNormalized_key`(`eventId`, `phoneNormalized`),
  INDEX `registrations_eventId_registeredAt_idx`(`eventId`, `registeredAt`),
  INDEX `registrations_utmSource_utmCampaign_idx`(`utmSource`, `utmCampaign`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `registrations`
  ADD CONSTRAINT `registrations_eventId_fkey`
  FOREIGN KEY (`eventId`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
