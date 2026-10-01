import type { CampaignConfig } from "@gah/types";
import { DEFAULT_REGISTRATION_FORM_CONFIG } from "@gah/types";

/**
 * Frontend campaign configuration — operator-controlled values will
 * replace these placeholders when backend integration is added.
 */
export const campaignConfig2026: CampaignConfig = {
  slug: "general-assembly-2026",
  state: "COUNTDOWN",
  title: "THE GENERAL ASSEMBLY",
  tagline: "MORE THAN CONQUERORS",
  scripture: "ROMANS 8:37",
  startsAt: "2026-11-18T09:00:00.000Z",
  endsAt: "2026-11-22T18:00:00.000Z",
  venue: null,
  registerUrl: null,
  registrationMode: "HUB",
  registrationActive: true,
  registrationForm: DEFAULT_REGISTRATION_FORM_CONFIG,
  registrationSuccessRedirectUrl: "/register/success",
  watchUrl: "/watch",
  streamUrl: null,
  featuredMinister: {
    id: "minister-selman",
    name: "Apostle Joshua Selman",
    role: "Guest Minister",
    description: "Apostle Joshua Selman will participate at The General Assembly 2026.",
    imageUrl: null,
    featured: true,
  },
  ministers: [
    {
      id: "minister-selman",
      name: "Apostle Joshua Selman",
      role: "Guest Minister",
      description: "Apostle Joshua Selman will participate at The General Assembly 2026.",
      imageUrl: null,
      featured: true,
    },
  ],
  programme: [],
  liveUpdates: [],
  logistics: [],
  faqs: [
    {
      id: "faq-register",
      question: "How do I register for The General Assembly 2026?",
      answer:
        "Registration will open on this page. Select Register to Attend when registration becomes available and follow the steps to secure your place.",
    },
    {
      id: "faq-dates",
      question: "When is The General Assembly 2026?",
      answer: "The General Assembly takes place 18–22 November 2026.",
    },
    {
      id: "faq-online",
      question: "Can I participate online?",
      answer:
        "Digital participation details will be published here when available. Select Watch for the latest streaming information.",
    },
  ],
  why: {
    title: "Why General Assembly",
    paragraphs: [
      "The General Assembly is a gathering of believers for worship, word, and wonder — a cinematic moment of encounter and commissioning.",
      "More Than Conquerors is our declaration for this season. Join believers from across nations as we respond to Romans 8:37 together.",
    ],
  },
  watch: {
    headline: "Experience The General Assembly",
    description:
      "Digital participation details will be published here when available. Return for live streaming during the event.",
  },
};
