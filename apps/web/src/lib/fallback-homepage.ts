import type { HomepageEventDto } from "@gah/types";

/** Static fallback when API is unavailable — mirrors seed data */
export const fallbackHomepage: HomepageEventDto = {
  slug: "general-assembly-2026",
  theme: "Kingdom Advancement",
  title: "General Assembly 2026",
  subtitle: "A gathering of believers for worship, word, and wonder",
  startsAt: "2026-06-15T09:00:00.000Z",
  endsAt: "2026-06-17T18:00:00.000Z",
  venue: {
    name: "Eko Convention Centre",
    address: "1 Water Corporation Drive, Victoria Island",
    city: "Lagos",
    country: "Nigeria",
    latitude: 6.4281,
    longitude: 3.4219,
    mapEmbedUrl: "https://maps.google.com/maps?q=Eko+Convention+Centre+Lagos&output=embed",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=Eko+Convention+Centre+Lagos",
  },
  featuredGuest: {
    name: "Apostle Joshua Selman",
    title: "Convener & Guest Minister",
    bio: "Apostle Joshua Selman will lead key sessions at General Assembly 2026.",
    imageUrl: null,
  },
  registerUrl: "/register",
  heroImageUrl: null,
  programme: [
    {
      id: "fb-1",
      startTime: "2026-06-15T09:00:00.000Z",
      endTime: "2026-06-15T10:30:00.000Z",
      title: "Opening Worship & Processional",
      description: "A cinematic opening of praise setting the atmosphere for the assembly.",
      speaker: "Worship Team",
    },
    {
      id: "fb-2",
      startTime: "2026-06-15T10:30:00.000Z",
      endTime: "2026-06-15T12:30:00.000Z",
      title: "Session I — The Kingdom Mandate",
      description: "Understanding our collective assignment in this season.",
      speaker: "Apostle Joshua Selman",
    },
  ],
  guests: [
    {
      id: "fb-g1",
      name: "Apostle Joshua Selman",
      title: "Convener & Guest Minister",
      bio: "Lead minister and convener of General Assembly 2026.",
      imageUrl: null,
      isFeatured: true,
    },
    {
      id: "fb-g2",
      name: "Pastor Sarah Adeyemi",
      title: "Worship Director",
      bio: "Oversees worship and creative arts for the assembly.",
      imageUrl: null,
      isFeatured: false,
    },
  ],
  faqs: [
    {
      id: "fb-f1",
      question: "How do I register for General Assembly 2026?",
      answer:
        "Click the Register button on this page to complete your registration. You will receive a confirmation email with your delegate details.",
    },
    {
      id: "fb-f2",
      question: "Is there a dress code?",
      answer: "Smart casual or modest formal attire is recommended.",
    },
  ],
};
