import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  // Get all due cards with their mistake and subject info
  const dueCards = await db.fsrCard.findMany({
    where: { due: { lte: new Date() } },
    include: { mistake: { include: { subject: true } } },
    orderBy: { due: "asc" },
  });

  return NextResponse.json(dueCards);
}
