"use client";

import type { CampaignFaq } from "@gah/types";
import { useState } from "react";

import { MaterialIcon } from "@/components/stitch/icon";

interface FaqSectionProps {
  faqs: CampaignFaq[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section id="faq" className="bg-surface-container w-full py-16 shadow-sm lg:py-24">
      <div className="px-gutter-sm lg:px-gutter-lg mx-auto flex w-full max-w-4xl flex-col gap-8">
        <div className="text-center">
          <span className="font-label-caps text-label-caps text-primary uppercase tracking-[0.25em]">
            Inquiries &amp; Answers
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface mb-3 mt-2">
            Frequently Asked Questions
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Clear directives for attendees regarding accreditation, venues, and participation.
          </p>
        </div>

        {faqs.length === 0 ? (
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center">
            Frequently asked questions will appear here when published.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="bg-surface-container-low overflow-hidden rounded-xl shadow-sm"
                >
                  <button
                    type="button"
                    className="flex w-full items-center justify-between px-6 py-5 text-left focus:outline-none"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : faq.id)}
                  >
                    <span className="font-headline-sm text-headline-sm text-on-surface pr-4 font-semibold">
                      {faq.question}
                    </span>
                    <MaterialIcon
                      name="expand_more"
                      className={`text-primary shrink-0 text-2xl transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="text-on-surface-variant font-body-md text-body-md bg-surface-container-low px-6 pb-6 pt-1 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
