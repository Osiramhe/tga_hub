import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();

const SEED_VERSION = "0.3.0-dev";
const EVENT_SLUG = "general-assembly-2026";

const DEV_SEED_NOTE =
  "Development seed — dates/theme align with GA 2026 campaign config. Venue and programme placeholders until operator publish.";

async function main() {
  console.log("🌱 Seeding General Assembly Hub database...");

  await prisma.seedStatus.upsert({
    where: { key: "foundation" },
    update: {
      version: SEED_VERSION,
      notes: DEV_SEED_NOTE,
      seededAt: new Date(),
    },
    create: {
      key: "foundation",
      version: SEED_VERSION,
      notes: DEV_SEED_NOTE,
    },
  });

  const startsAt = new Date("2026-11-18T09:00:00.000Z");
  const endsAt = new Date("2026-11-22T18:00:00.000Z");

  const eventPayload = {
    theme: "More Than Conquerors",
    title: "THE GENERAL ASSEMBLY",
    subtitle: "A gathering of believers for worship, word, and wonder",
    tagline: "MORE THAN CONQUERORS",
    scripture: "ROMANS 8:37",
    eventState: "COUNTDOWN",
    startsAt,
    endsAt,
    venueName: "Venue to be announced",
    venueAddress: "Address to be announced",
    venueCity: "City to be announced",
    venueCountry: "Nigeria",
    latitude: null as number | null,
    longitude: null as number | null,
    mapEmbedUrl: null as string | null,
    directionsUrl: null as string | null,
    featuredGuestName: "Apostle Joshua Selman",
    featuredGuestTitle: "Guest Minister",
    featuredGuestBio: "Apostle Joshua Selman will participate at The General Assembly 2026.",
    featuredGuestImage: null as string | null,
    registerUrl:
      process.env.REGISTRATION_URL?.trim() ||
      process.env.GA_REGISTRATION_URL?.trim() ||
      (null as string | null),
    registrationMode:
      process.env.REGISTRATION_URL?.trim() || process.env.GA_REGISTRATION_URL?.trim()
        ? "EXTERNAL"
        : "HUB",
    registrationActive: true,
    registrationFormConfig: {
      emailEnabled: true,
      emailRequired: false,
      cityStateEnabled: true,
      cityStateRequired: false,
      selfReportedSourceEnabled: true,
    },
    registrationProvider: null as string | null,
    registrationTrackingEnabled: true,
    registrationSuccessRedirectUrl: "/register/success",
    watchUrl: "/watch",
    streamUrl: null as string | null,
    watchTitle: "Experience The General Assembly",
    watchDescription:
      "Digital participation details will be published here when available. Return for live streaming during the event.",
    watchStatus: "upcoming",
    whyTitle: "Why General Assembly",
    whyBody: {
      paragraphs: [
        "The General Assembly is a gathering of believers for worship, word, and wonder — a cinematic moment of encounter and commissioning.",
        "More Than Conquerors is our declaration for this season. Join believers from across nations as we respond to Romans 8:37 together.",
      ],
    },
    heroImageUrl: null as string | null,
    isPublished: true,
  };

  const event = await prisma.event.upsert({
    where: { slug: EVENT_SLUG },
    update: eventPayload,
    create: {
      slug: EVENT_SLUG,
      ...eventPayload,
    },
  });

  await prisma.programmeItem.deleteMany({ where: { eventId: event.id } });
  await prisma.guest.deleteMany({ where: { eventId: event.id } });
  await prisma.faq.deleteMany({ where: { eventId: event.id } });
  await prisma.liveUpdate.deleteMany({ where: { eventId: event.id } });

  await prisma.guest.create({
    data: {
      eventId: event.id,
      name: "Apostle Joshua Selman",
      title: "Guest Minister",
      role: "Guest Minister",
      bio: "Apostle Joshua Selman will participate at The General Assembly 2026.",
      isFeatured: true,
      status: "PUBLISHED",
      sortOrder: 1,
    },
  });

  await prisma.faq.createMany({
    data: [
      {
        eventId: event.id,
        question: "How do I register for The General Assembly 2026?",
        answer:
          "Registration will open on this page. Select Register to Attend when registration becomes available and follow the steps to secure your place.",
        sortOrder: 1,
        status: "PUBLISHED",
      },
      {
        eventId: event.id,
        question: "When is The General Assembly 2026?",
        answer: "The General Assembly takes place 18–22 November 2026.",
        sortOrder: 2,
        status: "PUBLISHED",
      },
      {
        eventId: event.id,
        question: "Can I participate online?",
        answer:
          "Digital participation details will be published here when available. Select Watch for the latest streaming information.",
        sortOrder: 3,
        status: "PUBLISHED",
      },
    ],
  });

  await prisma.eventLogistics.upsert({
    where: { eventId: event.id },
    update: {
      arrivalInformation:
        "Detailed arrival instructions will be published closer to the event. Check Live Updates for the latest venue guidance.",
      additionalInformation: DEV_SEED_NOTE,
    },
    create: {
      eventId: event.id,
      arrivalInformation:
        "Detailed arrival instructions will be published closer to the event. Check Live Updates for the latest venue guidance.",
      additionalInformation: DEV_SEED_NOTE,
    },
  });

  await prisma.liveUpdate.create({
    data: {
      eventId: event.id,
      title: "Welcome",
      message:
        "The General Assembly Hub is live. Programme and venue details will be updated here.",
      type: "ANNOUNCEMENT",
      priority: 0,
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  const instagramSource = await prisma.campaignSource.upsert({
    where: { code: "instagram" },
    update: { name: "Koinonia Instagram", status: "ACTIVE", sortOrder: 10 },
    create: {
      code: "instagram",
      name: "Koinonia Instagram",
      description: "Official Instagram presence",
      status: "ACTIVE",
      sortOrder: 10,
    },
  });

  const socialChannel = await prisma.campaignChannel.upsert({
    where: { code: "social" },
    update: { name: "Social", status: "ACTIVE", sortOrder: 10 },
    create: {
      code: "social",
      name: "Social",
      description: "Social networks",
      status: "ACTIVE",
      sortOrder: 10,
    },
  });

  const gaCampaign = await prisma.marketingCampaign.upsert({
    where: { slug: "general-assembly-2026" },
    update: {
      name: "General Assembly 2026",
      status: "ACTIVE",
      eventId: event.id,
      startsAt,
      endsAt,
    },
    create: {
      slug: "general-assembly-2026",
      name: "General Assembly 2026",
      description: "Primary GA 2026 marketing campaign",
      status: "ACTIVE",
      eventId: event.id,
      startsAt,
      endsAt,
    },
  });

  const seedLink = await prisma.trackingLink.upsert({
    where: { slug: "ga-instagram-001" },
    update: {
      status: "ACTIVE",
      destinationUrl: "/register",
      marketingCampaignId: gaCampaign.id,
      sourceId: instagramSource.id,
      channelId: socialChannel.id,
    },
    create: {
      slug: "ga-instagram-001",
      marketingCampaignId: gaCampaign.id,
      sourceId: instagramSource.id,
      channelId: socialChannel.id,
      destinationUrl: "/register",
      status: "ACTIVE",
      utmSource: "instagram",
      utmMedium: "social",
      utmCampaign: "general-assembly-2026",
    },
  });

  const existingSampleQr = await prisma.qrCode.findFirst({
    where: { trackingLinkId: seedLink.id, name: "GA Instagram sample QR" },
  });
  if (!existingSampleQr) {
    await prisma.qrCode.create({
      data: {
        name: "GA Instagram sample QR",
        trackingLinkId: seedLink.id,
        status: "ACTIVE",
      },
    });
  }

  console.log("   Marketing seed: /go/ga-instagram-001 → /register");

  const roles = [
    {
      code: "DASHBOARD_VIEWER",
      name: "Dashboard Viewer",
      description: "View analytics and campaign performance only.",
    },
    {
      code: "TECHNICAL_OPERATOR",
      name: "Technical Operator",
      description: "Manage event content, campaigns, live updates, and notifications.",
    },
    {
      code: "TECHNICAL_SUPER_ADMIN",
      name: "Technical Super Admin",
      description: "Full system access including users and audit logs.",
    },
  ];

  const roleRecords: Record<string, string> = {};
  for (const role of roles) {
    const record = await prisma.role.upsert({
      where: { code: role.code },
      update: { name: role.name, description: role.description },
      create: role,
    });
    roleRecords[role.code] = record.id;
  }

  const seedPassword = process.env.SEED_DEV_PASSWORD;
  if (seedPassword && seedPassword.length >= 12) {
    const passwordHash = await bcrypt.hash(seedPassword, 12);
    const devUsers = [
      {
        email: "viewer@gah.dev",
        displayName: "Dev Dashboard Viewer",
        role: "DASHBOARD_VIEWER",
      },
      {
        email: "operator@gah.dev",
        displayName: "Dev Technical Operator",
        role: "TECHNICAL_OPERATOR",
      },
      {
        email: "superadmin@gah.dev",
        displayName: "Dev Super Admin",
        role: "TECHNICAL_SUPER_ADMIN",
      },
    ] as const;

    for (const entry of devUsers) {
      const user = await prisma.user.upsert({
        where: { email: entry.email },
        update: {
          passwordHash,
          displayName: entry.displayName,
          isActive: true,
        },
        create: {
          email: entry.email,
          passwordHash,
          displayName: entry.displayName,
          isActive: true,
        },
      });

      await prisma.userRole.upsert({
        where: {
          userId_roleId: {
            userId: user.id,
            roleId: roleRecords[entry.role],
          },
        },
        update: {},
        create: {
          userId: user.id,
          roleId: roleRecords[entry.role],
        },
      });
    }

    console.log("   Dev admin users seeded (viewer / operator / superadmin @gah.dev).");
  } else {
    console.log("   Set SEED_DEV_PASSWORD (12+ chars) in .env.local to seed dev admin users.");
  }

  console.log(`✅ Seed completed — event "${EVENT_SLUG}" (${SEED_VERSION})`);
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
