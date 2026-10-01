"use client";

import type { CampaignConfig } from "@gah/types";
import { useRouter } from "next/navigation";
import { useState } from "react";

const EVENT_STATES = ["PRE_LAUNCH", "CAMPAIGN", "COUNTDOWN", "LIVE_EVENT", "POST_EVENT"] as const;

interface EventSettingsPanelProps {
  slug: string;
  initial: CampaignConfig;
}

export function EventSettingsPanel({ slug, initial }: EventSettingsPanelProps) {
  const router = useRouter();
  const [eventState, setEventState] = useState(initial.state);
  const [registrationActive, setRegistrationActive] = useState(initial.registrationActive ?? true);
  const [registrationMode, setRegistrationMode] = useState(initial.registrationMode ?? "HUB");
  const [registerUrl, setRegisterUrl] = useState(initial.registerUrl ?? "");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch(`/api/admin/event/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventState,
          registrationActive,
          registrationMode,
          registerUrl: registerUrl.trim() || null,
        }),
      });
      const json = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !json.success) {
        setError(json.error ?? "Save failed");
        return;
      }
      setMessage("Event settings saved.");
      router.refresh();
    } catch {
      setError("Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border-outline-variant/40 bg-surface-container-low max-w-2xl space-y-5 rounded-2xl border p-6">
      {message && <p className="font-body-sm text-body-sm text-on-surface">{message}</p>}
      {error && (
        <p className="font-body-sm text-body-sm text-secondary" role="alert">
          {error}
        </p>
      )}

      <div>
        <label
          htmlFor="eventState"
          className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
        >
          Event state
        </label>
        <select
          id="eventState"
          value={eventState}
          onChange={(e) => setEventState(e.target.value as (typeof EVENT_STATES)[number])}
          className="font-body-md text-body-md border-outline-variant/50 bg-surface h-12 w-full rounded-lg border px-3"
        >
          {EVENT_STATES.map((state) => (
            <option key={state} value={state}>
              {state.replace(/_/g, " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-3">
        <input
          id="registrationActive"
          type="checkbox"
          checked={registrationActive}
          onChange={(e) => setRegistrationActive(e.target.checked)}
          className="h-4 w-4"
        />
        <label htmlFor="registrationActive" className="font-body-md text-body-md text-on-surface">
          Registration active
        </label>
      </div>

      <div>
        <label
          htmlFor="registrationMode"
          className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
        >
          Registration mode
        </label>
        <select
          id="registrationMode"
          value={registrationMode}
          onChange={(e) => setRegistrationMode(e.target.value as "HUB" | "EXTERNAL")}
          className="font-body-md text-body-md border-outline-variant/50 bg-surface h-12 w-full rounded-lg border px-3"
        >
          <option value="HUB">Hub form</option>
          <option value="EXTERNAL">External URL</option>
        </select>
      </div>

      {registrationMode === "EXTERNAL" && (
        <div>
          <label
            htmlFor="registerUrl"
            className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
          >
            External registration URL
          </label>
          <input
            id="registerUrl"
            type="url"
            value={registerUrl}
            onChange={(e) => setRegisterUrl(e.target.value)}
            className="font-body-md text-body-md border-outline-variant/50 bg-surface h-12 w-full rounded-lg border px-3"
          />
        </div>
      )}

      <button
        type="button"
        disabled={saving}
        onClick={() => void handleSave()}
        className="font-label-caps text-label-caps bg-secondary text-on-secondary h-12 rounded-lg px-6 font-bold uppercase tracking-wider disabled:opacity-60"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
    </div>
  );
}
