"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { adminBackend } from "@/lib/admin/client-api";
import { DEFAULT_EVENT_SLUG } from "@/lib/admin/constants";

export type LogisticsData = {
  venueName: string;
  venueAddress: string;
  venueCity: string;
  venueCountry: string;
  directionsUrl: string | null;
  parkingInformation: string | null;
  entranceInformation: string | null;
  transportInformation: string | null;
  arrivalInformation: string | null;
  additionalInformation: string | null;
  faqs: { id: string; question: string; answer: string; visibility: string }[];
};

interface LogisticsOpsPanelProps {
  initial: LogisticsData;
  canEdit: boolean;
}

export function LogisticsOpsPanel({ initial, canEdit }: LogisticsOpsPanelProps) {
  const router = useRouter();
  const slug = DEFAULT_EVENT_SLUG;
  const [data, setData] = useState(initial);
  const [faq, setFaq] = useState({ question: "", answer: "" });
  const [message, setMessage] = useState<string | null>(null);

  const save = async () => {
    if (!canEdit) return;
    const result = await adminBackend<{ success: boolean }>(`logistics/${slug}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    setMessage(result.ok ? "Logistics saved." : "Save failed.");
    router.refresh();
  };

  const addFaq = async () => {
    if (!canEdit || !faq.question.trim() || !faq.answer.trim()) return;
    const result = await adminBackend<{ success: boolean; data?: LogisticsData }>(
      `logistics/${slug}/faqs`,
      {
        method: "POST",
        body: JSON.stringify({ ...faq, visibility: "DRAFT" }),
      },
    );
    if (result.ok && result.json.success && result.json.data) {
      setData(result.json.data);
      setFaq({ question: "", answer: "" });
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      {message && <p className="text-on-surface text-sm">{message}</p>}
      <section className="border-outline-variant/40 bg-surface-container-low grid gap-3 rounded-2xl border p-6 md:grid-cols-2">
        {(
          [
            ["venueName", "Venue name"],
            ["venueAddress", "Address"],
            ["venueCity", "City"],
            ["venueCountry", "Country"],
            ["directionsUrl", "Directions URL"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="text-on-surface-variant text-sm">
            {label}
            <input
              disabled={!canEdit}
              value={data[key] ?? ""}
              onChange={(e) => setData((d) => ({ ...d, [key]: e.target.value }))}
              className="border-outline-variant/50 bg-surface mt-1 h-11 w-full rounded-lg border px-3 disabled:opacity-70"
            />
          </label>
        ))}
        {(
          [
            ["parkingInformation", "Parking"],
            ["entranceInformation", "Entrances"],
            ["transportInformation", "Transport"],
            ["arrivalInformation", "Arrival"],
            ["additionalInformation", "Notes"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="text-on-surface-variant text-sm md:col-span-2">
            {label}
            <textarea
              disabled={!canEdit}
              value={data[key] ?? ""}
              onChange={(e) => setData((d) => ({ ...d, [key]: e.target.value }))}
              className="border-outline-variant/50 bg-surface mt-1 w-full rounded-lg border px-3 py-2 disabled:opacity-70"
              rows={3}
            />
          </label>
        ))}
        {canEdit && (
          <button
            type="button"
            onClick={() => void save()}
            className="font-label-caps text-label-caps bg-secondary text-on-secondary h-11 rounded-lg uppercase tracking-wider md:col-span-2"
          >
            Save logistics
          </button>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-body-md text-body-md font-semibold">FAQs</h2>
        {canEdit && (
          <div className="border-outline-variant/40 space-y-2 rounded-xl border p-4">
            <input
              placeholder="Question"
              value={faq.question}
              onChange={(e) => setFaq((f) => ({ ...f, question: e.target.value }))}
              className="border-outline-variant/50 bg-surface h-11 w-full rounded-lg border px-3"
            />
            <textarea
              placeholder="Answer"
              value={faq.answer}
              onChange={(e) => setFaq((f) => ({ ...f, answer: e.target.value }))}
              className="border-outline-variant/50 bg-surface w-full rounded-lg border px-3 py-2"
              rows={3}
            />
            <button
              type="button"
              onClick={() => void addFaq()}
              className="font-label-caps text-label-caps bg-surface-container-high h-10 rounded-lg px-4 uppercase tracking-wider"
            >
              Add FAQ (draft)
            </button>
          </div>
        )}
        <ul className="space-y-2">
          {data.faqs.map((item) => (
            <li key={item.id} className="border-outline-variant/40 rounded-lg border p-3 text-sm">
              <p className="text-on-surface font-medium">{item.question}</p>
              <p className="text-on-surface-variant mt-1">{item.answer}</p>
              <p className="text-on-surface-variant mt-2 text-xs">Visibility: {item.visibility}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
