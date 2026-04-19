import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { getNextSchedule, ratingToGrade } from "@/lib/fsrs";

export async function POST(req: NextRequest) {
  const { cardId, rating } = await req.json();

  const card = await db.fsrCard.findUnique({ where: { id: cardId } });
  if (!card) return NextResponse.json({ error: "Card not found" }, { status: 404 });

  // Build ts-fsrs Card from DB record
  const fsrsCard = {
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsedDays,
    scheduled_days: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state as 0 | 1 | 2 | 3,
    learning_steps: 0,
    last_review: card.lastReview ?? undefined,
  };

  const grade = ratingToGrade(rating);
  const { card: nextCard, log } = getNextSchedule(fsrsCard, grade);

  // Update FSRS card
  await db.fsrCard.update({
    where: { id: cardId },
    data: {
      due: nextCard.due,
      stability: nextCard.stability,
      difficulty: nextCard.difficulty,
      elapsedDays: nextCard.elapsed_days,
      scheduledDays: nextCard.scheduled_days,
      reps: nextCard.reps,
      lapses: nextCard.lapses,
      state: nextCard.state,
      lastReview: nextCard.last_review ?? new Date(),
    },
  });

  // Log the review
  await db.reviewLog.create({
    data: {
      cardId,
      rating,
      reviewTime: log.review,
      elapsedDays: log.elapsed_days,
    },
  });

  return NextResponse.json({ ok: true, nextDue: nextCard.due });
}
