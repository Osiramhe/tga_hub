"use client";

import { Button, NotificationOptIn } from "@gah/ui";
import { useState } from "react";

import { trackAnalytics } from "@/lib/analytics";

import { useAttribution } from "./attribution-provider";

export function NotificationSubscribe() {
  const { trackEvent } = useAttribution();
  const [status, setStatus] = useState<"idle" | "subscribed" | "unsupported" | "dismissed">("idle");

  async function handleEnable() {
    if (!("Notification" in window)) {
      setStatus("unsupported");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setStatus("subscribed");
      await trackEvent("notification_subscription", { permission: "granted" });
      await trackAnalytics("notification_opt_in", { permission: "granted" });
    } else {
      setStatus("dismissed");
      await trackAnalytics("notification_opt_in", { permission: "denied" });
    }
  }

  if (status === "subscribed") {
    return <NotificationOptIn success />;
  }

  if (status === "unsupported") {
    return (
      <NotificationOptIn
        actions={
          <p
            style={{
              margin: 0,
              fontSize: "var(--gah-text-body-sm)",
              color: "var(--gah-color-text-muted)",
            }}
          >
            Notifications are not supported in this browser.
          </p>
        }
      />
    );
  }

  if (status === "dismissed") {
    return null;
  }

  return (
    <NotificationOptIn
      actions={
        <>
          <Button variant="campaign" size="md" onClick={handleEnable}>
            Enable Live Updates
          </Button>
          <Button variant="ghost" size="md" onClick={() => setStatus("dismissed")}>
            Not Now
          </Button>
        </>
      }
    />
  );
}
