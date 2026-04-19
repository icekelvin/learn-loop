import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient();

const subjects = [
  { name: "语文", color: "#ef4444" },
  { name: "数学", color: "#f97316" },
  { name: "英语", color: "#3b82f6" },
  { name: "物理", color: "#8b5cf6" },
  { name: "化学", color: "#06b6d4" },
  { name: "生物", color: "#22c55e" },
  { name: "历史", color: "#a855f7" },
  { name: "地理", color: "#14b8a6" },
  { name: "政治", color: "#f59e0b" },
];

async function main() {
  console.log("Seeding subjects...");
  for (const s of subjects) {
    await db.subject.create({ data: s });
  }
  console.log("Done!");
}

main();
