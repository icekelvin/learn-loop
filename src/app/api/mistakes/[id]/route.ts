import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const mistake = await db.mistake.findUnique({
    where: { id },
    include: { subject: true, fsrCard: true },
  });
  if (!mistake) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(mistake);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const mistake = await db.mistake.update({
    where: { id },
    data: {
      subjectId: body.subjectId,
      content: body.content,
      images: JSON.stringify(body.images || []),
      answer: body.answer,
      analysis: body.analysis,
      difficulty: body.difficulty,
      errorType: body.errorType,
      source: body.source,
      knowledgePoint: body.knowledgePoint,
    },
  });
  return NextResponse.json(mistake);
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await db.mistake.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
