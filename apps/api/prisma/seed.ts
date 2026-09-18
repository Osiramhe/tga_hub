import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SEED_VERSION = "0.1.0";

async function main() {
  console.log("🌱 Seeding General Assembly Hub database...");

  await prisma.seedStatus.upsert({
    where: { key: "foundation" },
    update: {
      version: SEED_VERSION,
      notes: "Foundation seed — no feature data yet",
      seededAt: new Date(),
    },
    create: {
      key: "foundation",
      version: SEED_VERSION,
      notes: "Foundation seed — no feature data yet",
    },
  });

  console.log("✅ Seed completed successfully");
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
