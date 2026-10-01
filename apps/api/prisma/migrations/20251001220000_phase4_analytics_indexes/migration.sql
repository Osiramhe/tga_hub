-- Phase 4: registration analytics indexes + optional tracking link FK on registrations

ALTER TABLE `registrations`
  ADD CONSTRAINT `registrations_trackingLinkId_fkey`
  FOREIGN KEY (`trackingLinkId`) REFERENCES `tracking_links`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX `registrations_eventId_campaignId_registeredAt_idx`
  ON `registrations`(`eventId`, `campaignId`, `registeredAt`);

CREATE INDEX `attribution_events_eventType_createdAt_idx`
  ON `attribution_events`(`eventType`, `createdAt`);

CREATE INDEX `attribution_sessions_createdAt_campaignId_idx`
  ON `attribution_sessions`(`createdAt`, `campaignId`);
