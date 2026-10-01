ALTER TABLE `programme_items`
  ADD COLUMN `visibility` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN `guestId` VARCHAR(191) NULL,
  ADD COLUMN `createdById` VARCHAR(191) NULL,
  ADD COLUMN `updatedById` VARCHAR(191) NULL;

UPDATE `programme_items`
SET `visibility` = 'PUBLISHED', `status` = 'UPCOMING'
WHERE `status` = 'PUBLISHED';

CREATE INDEX `programme_items_eventId_visibility_idx` ON `programme_items`(`eventId`, `visibility`);

ALTER TABLE `programme_items`
  ADD CONSTRAINT `programme_items_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `guests`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `guests`
  ADD COLUMN `visibility` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN `createdById` VARCHAR(191) NULL,
  ADD COLUMN `updatedById` VARCHAR(191) NULL;

UPDATE `guests`
SET `visibility` = 'PUBLISHED', `status` = 'ACTIVE'
WHERE `status` = 'PUBLISHED';

CREATE INDEX `guests_eventId_visibility_idx` ON `guests`(`eventId`, `visibility`);

ALTER TABLE `faqs`
  ADD COLUMN `visibility` VARCHAR(191) NOT NULL DEFAULT 'DRAFT',
  ADD COLUMN `createdById` VARCHAR(191) NULL,
  ADD COLUMN `updatedById` VARCHAR(191) NULL;

UPDATE `faqs`
SET `visibility` = 'PUBLISHED', `status` = 'ACTIVE'
WHERE `status` = 'PUBLISHED';

CREATE INDEX `faqs_eventId_visibility_idx` ON `faqs`(`eventId`, `visibility`);

ALTER TABLE `live_updates`
  ADD COLUMN `publishedById` VARCHAR(191) NULL,
  ADD COLUMN `createdById` VARCHAR(191) NULL,
  ADD COLUMN `updatedById` VARCHAR(191) NULL;

UPDATE `live_updates` SET `type` = 'ANNOUNCEMENT' WHERE `type` = 'GENERAL';
