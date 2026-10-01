ALTER TABLE `registrations`
  ADD COLUMN `attendanceMode` VARCHAR(191) NOT NULL DEFAULT 'ONSITE',
  ADD COLUMN `inviteCode` VARCHAR(191) NULL,
  ADD COLUMN `referrerId` VARCHAR(191) NULL;

CREATE INDEX `registrations_eventId_referrerId_idx` ON `registrations`(`eventId`, `referrerId`);
CREATE INDEX `registrations_eventId_inviteCode_idx` ON `registrations`(`eventId`, `inviteCode`);
