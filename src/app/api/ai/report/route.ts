import { db } from "@/lib/db";
import { generateWeaknessReport } from "@/lib/ai";
import { NextResponse } from "next/server";

export async function POST() {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY not configured" }, { status: 500 });
  }

  const mistakes = await db.mistake.findMany({
    include: { subject: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  if (mistakes.length === 0) {
    return NextResponse.json({ error: "No mistakes to analyze" }, { status: 400 });
  }

  const report = await generateWeaknessReport(
    mistakes.map((m) => ({
      content: m.content,
      subject: m.subject.name,
      errorType: m.errorType,
      knowledgePoint: m.knowledgePoint,
      difficulty: m.difficulty,
      createdAt: m.createdAt.toISOString(),
    })),
  );

  return NextResponse.json(report);
}
