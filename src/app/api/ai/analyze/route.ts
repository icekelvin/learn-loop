import { db } from "@/lib/db";
import { analyzeMistake } from "@/lib/ai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { mistakeId } = await req.json();
  if (!mistakeId) return NextResponse.json({ error: "mistakeId required" }, { status: 400 });

  const mistake = await db.mistake.findUnique({
    where: { id: mistakeId },
    include: { subject: true, aiAnalysis: true },
  });
  if (!mistake) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Return cached analysis if exists
  if (mistake.aiAnalysis) {
    return NextResponse.json({
      errorAnalysis: mistake.aiAnalysis.errorAnalysis,
      knowledgePoints: JSON.parse(mistake.aiAnalysis.knowledgePoints),
      suggestion: mistake.aiAnalysis.suggestion,
      similarTopics: JSON.parse(mistake.aiAnalysis.similarTopics),
      cached: true,
    });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY not configured" }, { status: 500 });
  }

  const result = await analyzeMistake({
    content: mistake.content,
    answer: mistake.answer,
    analysis: mistake.analysis,
    subject: mistake.subject.name,
    errorType: mistake.errorType,
    difficulty: mistake.difficulty,
    knowledgePoint: mistake.knowledgePoint,
  });

  // Cache the result
  await db.aiAnalysis.create({
    data: {
      mistakeId,
      errorAnalysis: result.error_analysis || "",
      knowledgePoints: JSON.stringify(result.knowledge_points || []),
      suggestion: result.suggestion || "",
      similarTopics: JSON.stringify(result.similar_topics || []),
    },
  });

  return NextResponse.json({
    errorAnalysis: result.error_analysis || "",
    knowledgePoints: result.knowledge_points || [],
    suggestion: result.suggestion || "",
    similarTopics: result.similar_topics || [],
    cached: false,
  });
}
