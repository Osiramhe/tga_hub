"use client";

import { Button, Text } from "@gah/ui";
import { useState } from "react";

import { useAttribution } from "./attribution-provider";

export function NotificationSubscribe() {
  const { trackEvent } = useAttribution();
  const [status, setStatus] = useState<"idle" | "subscribed" | "unsupported" | "denied">("idle");

  async function handleSubscribe() {
    if (!("Notification" in window)) {
      setStatus("unsupported");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setStatus("subscribed");
      await trackEvent("notification_subscription", { permission: "granted" });
    } else {
      setStatus("denied");
      await trackEvent("notification_subscription", { permission: "denied" });
    }
  }

  return (
    <div
      style={{
        padding: "var(--gah-space-3)",
        borderRadius: "var(--gah-radius-lg)",
        background: "var(--gah-color-ivory-50)",
        border: "1px solid var(--gah-color-border-subtle)",
      }}
    >
      <Text variant="h3">Stay updated</Text>
      <Text variant="body-sm" muted style={{ marginTop: "var(--gah-space-1)" }}>
        Get reminders before General Assembly 2026 begins.
      </Text>
      <div style={{ marginTop: "var(--gah-space-2)" }}>
        {status === "subscribed" ? (
          <Text variant="body-sm" accent>
            Notifications enabled — we&apos;ll remind you before the event.
          </Text>
        ) : status === "unsupported" ? (
          <Text variant="body-sm" muted>
            Notifications are not supported in this browser.
          </Text>
        ) : status === "denied" ? (
          <Text variant="body-sm" muted>
            Notifications were blocked. Enable them in browser settings to receive reminders.
          </Text>
        ) : (
          <Button variant="gold" size="md" onClick={handleSubscribe}>
            Enable Notifications
          </Button>
        )}
      </div>
    </div>
  );
}
