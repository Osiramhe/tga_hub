ALTER TABLE `users` ADD COLUMN `lastLoginAt` DATETIME(3) NULL;

ALTER TABLE `audit_logs` ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT 'success';

CREATE INDEX `audit_logs_userId_createdAt_idx` ON `audit_logs`(`userId`, `createdAt`);
