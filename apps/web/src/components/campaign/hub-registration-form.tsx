"use client";

import type { AttendanceMode, CampaignConfig } from "@gah/types";
import { DEFAULT_REGISTRATION_FORM_CONFIG, SELF_REPORTED_SOURCES } from "@gah/types";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useAttribution } from "@/components/attribution";
import { MaterialIcon } from "@/components/stitch/icon";
import { NIGERIA_STATES } from "@/config/nigeria-states";
import { trackAnalytics } from "@/lib/analytics";
import { resolveRegistrationSuccessPath } from "@/lib/campaign/resolve-register-href";
import { getReferralContext } from "@/lib/invite/session";

type FormState = "IDLE" | "SUBMITTING" | "VALIDATION_ERROR" | "SERVER_ERROR" | "ALREADY_REGISTERED";

interface HubRegistrationFormProps {
  config: CampaignConfig;
}

const COUNTRY_CODES = [
  { label: "Nigeria (+234)", value: "+234" },
  { label: "Ghana (+233)", value: "+233" },
  { label: "UK (+44)", value: "+44" },
  { label: "US (+1)", value: "+1" },
  { label: "Other (+)", value: "+" },
] as const;

export function HubRegistrationForm({ config }: HubRegistrationFormProps) {
  const router = useRouter();
  const { attribution, trackEvent } = useAttribution();
  const formConfig = config.registrationForm ?? DEFAULT_REGISTRATION_FORM_CONFIG;
  const started = useRef(false);

  const [fullName, setFullName] = useState("");
  const [attendanceMode, setAttendanceMode] = useState<AttendanceMode>("ONSITE");
  const [phoneCountryCode, setPhoneCountryCode] = useState("+234");
  const [phoneNational, setPhoneNational] = useState("");
  const [email, setEmail] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [selfReportedSource, setSelfReportedSource] = useState("");
  const [formState, setFormState] = useState<FormState>("IDLE");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [bannerError, setBannerError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void trackAnalytics("registration_start", { event: config.slug });
    void trackEvent("registration_start", { event: config.slug });
  }, [config.slug, trackEvent]);

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errors.fullName = "Enter your full name";
    }
    if (phoneNational.replace(/\D/g, "").length < 7) {
      errors.phoneNational = "Enter a valid phone number";
    }
    if (attendanceMode !== "ONSITE" && attendanceMode !== "ONLINE") {
      errors.attendanceMode = "Choose how you plan to attend";
    }
    if (formConfig.emailRequired && !email.trim()) {
      errors.email = "Email is required";
    } else if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "Enter a valid email address";
    }
    if (formConfig.cityStateRequired) {
      if (!state) errors.state = "Select your state";
      if (!city.trim()) errors.city = "Enter your city";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormState("VALIDATION_ERROR");
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBannerError(null);
    if (!validate()) return;

    setFormState("SUBMITTING");
    void trackAnalytics("registration_submit", { event: config.slug });
    void trackEvent("registration_submit", { event: config.slug });

    const referral = getReferralContext();

    const payload = {
      eventSlug: config.slug,
      fullName: fullName.trim(),
      attendanceMode,
      inviteCode: referral?.inviteId ?? null,
      referrerId: referral?.referrerId ?? null,
      phoneCountryCode,
      phoneNational: phoneNational.trim(),
      email: formConfig.emailEnabled ? email.trim() || null : null,
      state: formConfig.cityStateEnabled ? state || null : null,
      city: formConfig.cityStateEnabled ? city.trim() || null : null,
      selfReportedSource: formConfig.selfReportedSourceEnabled ? selfReportedSource || null : null,
      sessionId: attribution?.sessionId ?? null,
      visitorId: attribution?.sessionId ?? null,
      utmSource: attribution?.utmSource ?? null,
      utmMedium: attribution?.utmMedium ?? null,
      utmCampaign: attribution?.utmCampaign ?? null,
      utmContent: attribution?.utmContent ?? null,
      utmTerm: attribution?.utmTerm ?? null,
      trackingLinkId: attribution?.trackingLinkId ?? null,
      campaignId: attribution?.campaignId ?? null,
      mediaPartnerId: attribution?.mediaPartnerId ?? null,
      campaignAssetId: attribution?.campaignAssetId ?? null,
      channel: attribution?.utmMedium ?? null,
      source: attribution?.utmSource ?? null,
    };

    try {
      const response = await fetch("/api/registrations/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await response.json()) as {
        success?: boolean;
        error?: string;
        code?: string;
      };

      if (response.status === 409 || json.code === "ALREADY_REGISTERED") {
        setFormState("ALREADY_REGISTERED");
        setBannerError("It looks like you may already be registered.");
        return;
      }

      if (!response.ok || !json.success) {
        setFormState("SERVER_ERROR");
        setBannerError(json.error ?? "We could not complete registration. Please try again.");
        return;
      }

      const referralMeta = {
        attendance_mode: attendanceMode,
        referrer: referral?.referrerId,
        invite_id: referral?.inviteId,
      };
      void trackAnalytics("registration_complete", { event: config.slug, ...referralMeta });
      void trackEvent("registration_complete", { event: config.slug, ...referralMeta });
      if (referral?.inviteId) {
        void trackAnalytics("invite_converted", { action: "register", ...referralMeta });
        void trackEvent("invite_converted", { action: "register", ...referralMeta });
      }

      const successPath = resolveRegistrationSuccessPath(config);
      router.push(successPath);
    } catch {
      setFormState("SERVER_ERROR");
      setBannerError("We could not complete registration. Please try again.");
    }
  };

  const submitting = formState === "SUBMITTING";

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="bg-surface-container-low space-y-space-md p-space-lg rounded-2xl shadow-sm"
      noValidate
    >
      {bannerError && (
        <div
          className="border-secondary/40 bg-secondary-container/30 text-on-secondary-container rounded-lg border px-4 py-3 text-sm"
          role="alert"
        >
          {bannerError}
        </div>
      )}

      <div>
        <label
          htmlFor="fullName"
          className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
        >
          Full name <span className="text-secondary">*</span>
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="font-body-md text-body-md border-outline-variant/50 bg-surface focus:border-secondary h-14 w-full rounded-lg border px-4 outline-none"
          aria-invalid={Boolean(fieldErrors.fullName)}
        />
        {fieldErrors.fullName && (
          <p className="font-body-sm text-body-sm text-secondary mt-1">{fieldErrors.fullName}</p>
        )}
      </div>

      <fieldset>
        <legend className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider">
          How will you attend? <span className="text-secondary">*</span>
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              { value: "ONSITE" as const, label: "Onsite", hint: "In person at the venue" },
              { value: "ONLINE" as const, label: "Online", hint: "Join via live stream" },
            ] as const
          ).map((option) => {
            const selected = attendanceMode === option.value;
            return (
              <label
                key={option.value}
                className={`border-outline-variant/50 flex cursor-pointer flex-col rounded-lg border p-4 transition-colors ${
                  selected ? "border-secondary bg-secondary-container/20" : "bg-surface"
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="attendanceMode"
                    value={option.value}
                    checked={selected}
                    onChange={() => setAttendanceMode(option.value)}
                    className="text-secondary h-4 w-4"
                  />
                  <span className="font-body-md text-body-md text-on-surface font-semibold">
                    {option.label}
                  </span>
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant mt-1 pl-6">
                  {option.hint}
                </span>
              </label>
            );
          })}
        </div>
        {fieldErrors.attendanceMode && (
          <p className="font-body-sm text-body-sm text-secondary mt-1">
            {fieldErrors.attendanceMode}
          </p>
        )}
      </fieldset>

      <div>
        <label
          htmlFor="phoneNational"
          className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
        >
          Phone number <span className="text-secondary">*</span>
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            id="phoneCountryCode"
            value={phoneCountryCode}
            onChange={(e) => setPhoneCountryCode(e.target.value)}
            className="font-body-md text-body-md border-outline-variant/50 bg-surface h-14 min-w-[140px] rounded-lg border px-3"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            id="phoneNational"
            name="phoneNational"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="801 234 5678"
            value={phoneNational}
            onChange={(e) => setPhoneNational(e.target.value)}
            className="font-body-md text-body-md border-outline-variant/50 bg-surface focus:border-secondary h-14 min-w-0 flex-1 rounded-lg border px-4 outline-none"
            aria-invalid={Boolean(fieldErrors.phoneNational)}
          />
        </div>
        {fieldErrors.phoneNational && (
          <p className="font-body-sm text-body-sm text-secondary mt-1">
            {fieldErrors.phoneNational}
          </p>
        )}
      </div>

      {formConfig.emailEnabled && (
        <div>
          <label
            htmlFor="email"
            className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
          >
            Email{" "}
            {formConfig.emailRequired ? <span className="text-secondary">*</span> : "(optional)"}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="font-body-md text-body-md border-outline-variant/50 bg-surface focus:border-secondary h-14 w-full rounded-lg border px-4 outline-none"
            aria-invalid={Boolean(fieldErrors.email)}
          />
          {fieldErrors.email && (
            <p className="font-body-sm text-body-sm text-secondary mt-1">{fieldErrors.email}</p>
          )}
        </div>
      )}

      {formConfig.cityStateEnabled && (
        <div className="gap-space-md grid sm:grid-cols-2">
          <div>
            <label
              htmlFor="state"
              className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
            >
              State {formConfig.cityStateRequired ? <span className="text-secondary">*</span> : ""}
            </label>
            <select
              id="state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="font-body-md text-body-md border-outline-variant/50 bg-surface h-14 w-full rounded-lg border px-3"
            >
              <option value="">Select state</option>
              {NIGERIA_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {fieldErrors.state && (
              <p className="font-body-sm text-body-sm text-secondary mt-1">{fieldErrors.state}</p>
            )}
          </div>
          <div>
            <label
              htmlFor="city"
              className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
            >
              City {formConfig.cityStateRequired ? <span className="text-secondary">*</span> : ""}
            </label>
            <input
              id="city"
              name="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="font-body-md text-body-md border-outline-variant/50 bg-surface h-14 w-full rounded-lg border px-4 outline-none"
            />
            {fieldErrors.city && (
              <p className="font-body-sm text-body-sm text-secondary mt-1">{fieldErrors.city}</p>
            )}
          </div>
        </div>
      )}

      {formConfig.selfReportedSourceEnabled && (
        <div>
          <label
            htmlFor="selfReportedSource"
            className="font-label-caps text-label-caps text-on-surface mb-2 block uppercase tracking-wider"
          >
            How did you hear about General Assembly? (optional)
          </label>
          <select
            id="selfReportedSource"
            value={selfReportedSource}
            onChange={(e) => setSelfReportedSource(e.target.value)}
            className="font-body-md text-body-md border-outline-variant/50 bg-surface h-14 w-full rounded-lg border px-3"
          >
            <option value="">Select one</option>
            {SELF_REPORTED_SOURCES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
            Self-reported only — campaign attribution is captured automatically from your link.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="font-label-caps text-label-caps bg-secondary text-on-secondary hover:bg-secondary-fixed h-14 w-full rounded-lg font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <span className="inline-flex items-center justify-center gap-2">
            <MaterialIcon name="progress_activity" className="animate-spin text-lg" />
            Registering…
          </span>
        ) : (
          "Register to attend"
        )}
      </button>
    </form>
  );
}
