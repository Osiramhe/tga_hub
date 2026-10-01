-- CreateTable
CREATE TABLE `invites` (
    `id` VARCHAR(191) NOT NULL,
    `inviteCode` VARCHAR(191) NOT NULL,
    `referrerId` VARCHAR(191) NOT NULL,
    `referrerName` VARCHAR(191) NULL,
    `campaign` VARCHAR(191) NOT NULL,
    `source` VARCHAR(191) NOT NULL,
    `landingPath` VARCHAR(191) NOT NULL DEFAULT '/',
    `openCount` INTEGER NOT NULL DEFAULT 0,
    `openedAt` DATETIME(3) NULL,
    `convertedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `invites_inviteCode_key`(`inviteCode`),
    INDEX `invites_referrerId_idx`(`referrerId`),
    INDEX `invites_campaign_idx`(`campaign`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `invite_events` (
    `id` VARCHAR(191) NOT NULL,
    `inviteId` VARCHAR(191) NOT NULL,
    `eventType` VARCHAR(191) NOT NULL,
    `pagePath` VARCHAR(191) NULL,
    `metadata` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `invite_events_inviteId_eventType_idx`(`inviteId`, `eventType`),
    INDEX `invite_events_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `invite_events` ADD CONSTRAINT `invite_events_inviteId_fkey` FOREIGN KEY (`inviteId`) REFERENCES `invites`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
