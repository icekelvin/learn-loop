import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const subjectId = searchParams.get("subjectId");
  const difficulty = searchParams.get("difficulty");
  const errorType = searchParams.get("errorType");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (subjectId) where.subjectId = subjectId;
  if (difficulty) where.difficulty = difficulty;
  if (errorType) where.errorType = errorType;
  if (search) where.content = { contains: search };

  const mistakes = await db.mistake.findMany({
    where,
    include: { subject: true, fsrCard: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(mistakes);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { subjectId, content, images, answer, analysis, difficulty, errorType, source, knowledgePoint } = body;

  const mistake = await db.mistake.create({
    data: {
      subjectId,
      content,
      images: JSON.stringify(images || []),
      answer: answer || "",
      analysis: analysis || "",
      difficulty: difficulty || "medium",
      errorType: errorType || "concept",
      source: source || "",
      knowledgePoint: knowledgePoint || "",
    },
  });

  // Create FSRS card with due = now (new card)
  await db.fsrCard.create({
    data: {
      mistakeId: mistake.id,
      due: new Date(),
      state: 0, // New
    },
  });

  return NextResponse.json(mistake, { status: 201 });
}
