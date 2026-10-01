"use client";

import { useState } from "react";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import { trackAnalytics } from "@/lib/analytics";

export function LiveUpdatesOptIn() {
  const { trackEvent } = useAttribution();
  const [step, setStep] = useState<"intro" | "done" | "unsupported">("intro");

  const handleEnable = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setStep("unsupported");
      return;
    }

    void trackAnalytics("notification_opt_in", { surface: "registration_success" });
    void trackEvent("notification_subscription", { surface: "registration_success" });

    try {
      await Notification.requestPermission();
    } catch {
      /* user dismissed */
    }
    setStep("done");
  };

  if (step === "done") {
    return (
      <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
        Notification preference saved for this browser.
      </p>
    );
  }

  if (step === "unsupported") {
    return (
      <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
        Notifications are not supported in this browser. Use the Live updates page instead.
      </p>
    );
  }

  return (
    <div className="bg-surface-container p-space-md rounded-xl text-center">
      <p className="font-body-md text-body-md text-on-surface mb-3">
        Get important General Assembly programme, session, and venue updates directly on your
        device.
      </p>
      <button
        type="button"
        onClick={() => void handleEnable()}
        className="font-label-caps text-label-caps bg-primary text-on-primary hover:bg-secondary hover:text-on-secondary inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 font-bold uppercase tracking-wider"
      >
        <MaterialIcon name="notifications_active" />
        Enable live updates
      </button>
    </div>
  );
}
