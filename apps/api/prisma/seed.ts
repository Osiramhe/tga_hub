import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SEED_VERSION = "0.2.0";
const EVENT_SLUG = "general-assembly-2026";

async function main() {
  console.log("🌱 Seeding General Assembly Hub database...");

  await prisma.seedStatus.upsert({
    where: { key: "foundation" },
    update: {
      version: SEED_VERSION,
      notes: "Homepage event, programme, guests, and FAQ seed data",
      seededAt: new Date(),
    },
    create: {
      key: "foundation",
      version: SEED_VERSION,
      notes: "Homepage event, programme, guests, and FAQ seed data",
    },
  });

  const startsAt = new Date("2026-06-15T09:00:00.000Z");
  const endsAt = new Date("2026-06-17T18:00:00.000Z");

  const event = await prisma.event.upsert({
    where: { slug: EVENT_SLUG },
    update: {},
    create: {
      slug: EVENT_SLUG,
      theme: "Kingdom Advancement",
      title: "General Assembly 2026",
      subtitle: "A gathering of believers for worship, word, and wonder",
      startsAt,
      endsAt,
      venueName: "Eko Convention Centre",
      venueAddress: "1 Water Corporation Drive, Victoria Island",
      venueCity: "Lagos",
      venueCountry: "Nigeria",
      latitude: 6.4281,
      longitude: 3.4219,
      mapEmbedUrl: "https://maps.google.com/maps?q=Eko+Convention+Centre+Lagos&output=embed",
      directionsUrl:
        "https://www.google.com/maps/dir/?api=1&destination=Eko+Convention+Centre+Lagos",
      featuredGuestName: "Apostle Joshua Selman",
      featuredGuestTitle: "Convener & Guest Minister",
      featuredGuestBio:
        "Apostle Joshua Selman is a Nigerian minister and televangelist known for teaching on the kingdom, prayer, and spiritual growth. He will lead key sessions at General Assembly 2026.",
      featuredGuestImage: null,
      registerUrl: "/register",
      heroImageUrl: null,
      isPublished: true,
    },
  });

  await prisma.programmeItem.deleteMany({ where: { eventId: event.id } });
  await prisma.guest.deleteMany({ where: { eventId: event.id } });
  await prisma.faq.deleteMany({ where: { eventId: event.id } });

  const day1 = new Date("2026-06-15T09:00:00.000Z");
  const day2 = new Date("2026-06-16T09:00:00.000Z");
  const day3 = new Date("2026-06-17T09:00:00.000Z");

  await prisma.programmeItem.createMany({
    data: [
      {
        eventId: event.id,
        startTime: day1,
        endTime: new Date("2026-06-15T10:30:00.000Z"),
        title: "Opening Worship & Processional",
        description: "A cinematic opening of praise setting the atmosphere for the assembly.",
        speaker: "Worship Team",
        sortOrder: 1,
      },
      {
        eventId: event.id,
        startTime: new Date("2026-06-15T10:30:00.000Z"),
        endTime: new Date("2026-06-15T12:30:00.000Z"),
        title: "Session I — The Kingdom Mandate",
        description: "Understanding our collective assignment in this season.",
        speaker: "Apostle Joshua Selman",
        sortOrder: 2,
      },
      {
        eventId: event.id,
        startTime: new Date("2026-06-15T14:00:00.000Z"),
        endTime: new Date("2026-06-15T16:00:00.000Z"),
        title: "Breakout: Prayer & Intercession",
        description: "Guided intercession for nations, families, and the church.",
        speaker: "Prayer Directorate",
        sortOrder: 3,
      },
      {
        eventId: event.id,
        startTime: day2,
        endTime: new Date("2026-06-16T12:00:00.000Z"),
        title: "Session II — Spiritual Intelligence",
        description: "Equipping believers to walk in discernment and wisdom.",
        speaker: "Apostle Joshua Selman",
        sortOrder: 4,
      },
      {
        eventId: event.id,
        startTime: new Date("2026-06-16T14:00:00.000Z"),
        endTime: new Date("2026-06-16T17:00:00.000Z"),
        title: "Leadership Roundtable",
        description: "Stewards and leaders discuss building enduring ministries.",
        speaker: "Guest Panel",
        sortOrder: 5,
      },
      {
        eventId: event.id,
        startTime: day3,
        endTime: new Date("2026-06-17T13:00:00.000Z"),
        title: "Closing Convocation",
        description: "Final impartation, communion, and commissioning.",
        speaker: "Apostle Joshua Selman",
        sortOrder: 6,
      },
    ],
  });

  await prisma.guest.createMany({
    data: [
      {
        eventId: event.id,
        name: "Apostle Joshua Selman",
        title: "Convener & Guest Minister",
        bio: "Lead minister and convener of General Assembly 2026.",
        isFeatured: true,
        sortOrder: 1,
      },
      {
        eventId: event.id,
        name: "Pastor Sarah Adeyemi",
        title: "Worship Director",
        bio: "Oversees worship and creative arts for the assembly.",
        sortOrder: 2,
      },
      {
        eventId: event.id,
        name: "Dr. Emmanuel Okon",
        title: "Conference Host",
        bio: "Coordinates logistics and delegate experience.",
        sortOrder: 3,
      },
      {
        eventId: event.id,
        name: "Minister Grace Bello",
        title: "Intercession Lead",
        bio: "Leads prayer and intercession tracks throughout the event.",
        sortOrder: 4,
      },
    ],
  });

  await prisma.faq.createMany({
    data: [
      {
        eventId: event.id,
        question: "How do I register for General Assembly 2026?",
        answer:
          "Click the Register button on this page to complete your registration. You will receive a confirmation email with your delegate details.",
        sortOrder: 1,
      },
      {
        eventId: event.id,
        question: "Is there a dress code?",
        answer:
          "Smart casual or modest formal attire is recommended. Comfortable shoes are advised for extended sessions.",
        sortOrder: 2,
      },
      {
        eventId: event.id,
        question: "Are children welcome?",
        answer:
          "Yes. A supervised children's programme is available for ages 4–12. Please indicate during registration if you require childcare.",
        sortOrder: 3,
      },
      {
        eventId: event.id,
        question: "Where can I stay near the venue?",
        answer:
          "Partner hotels near Eko Convention Centre offer delegate rates. Details are shared after registration confirmation.",
        sortOrder: 4,
      },
      {
        eventId: event.id,
        question: "Will sessions be live-streamed?",
        answer:
          "Selected sessions will be streamed for registered virtual delegates. In-person attendance is encouraged for the full experience.",
        sortOrder: 5,
      },
    ],
  });

  console.log(`✅ Seed completed — event "${EVENT_SLUG}" ready`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
