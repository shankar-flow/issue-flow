// server/src/db-test.ts
import { prisma } from "./db.js";

async function runDbCheck(): Promise<void> {
  console.log("🔌 Connecting to PostgreSQL via Prisma v7...");

  const created = await prisma.issue.create({
    data: {
      title: "Verify PostgreSQL connection and Prisma migration latest",
      description: "Day 3 smoke test for Issue model read/write latest.",
      priority: "LOW",
      status: "IN_PROGRESS",
    },
  });

  console.log("✅ Created Issue:", created);

  const allIssues = await prisma.issue.findMany({
    orderBy: { createdAt: "desc" },
  });

  console.log(`📋 Total Issues in DB: ${allIssues.length}`);
  allIssues.forEach((issue) => {
    console.log(` - [${issue.status}] (${issue.priority}) ${issue.title} (${issue.id})`);
  });
}

runDbCheck()
  .catch((err) => {
    console.error("❌ DB test failed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });