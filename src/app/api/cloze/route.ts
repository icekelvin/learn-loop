import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { mistakeId, template, clozes } = await req.json();
  if (!mistakeId || !template) {
    return NextResponse.json({ error: "mistakeId and template required" }, { status: 400 });
  }
  const card = await db.clozeCard.create({
    data: { mistakeId, template, clozes: JSON.stringify(clozes || []) },
  });
  return NextResponse.json(card, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const mistakeId = searchParams.get("mistakeId");
  if (mistakeId) {
    const cards = await db.clozeCard.findMany({ where: { mistakeId } });
    return NextResponse.json(cards);
  }
  const cards = await db.clozeCard.findMany({ include: { mistake: { include: { subject: true } } } });
  return NextResponse.json(cards);
}

export async function PUT(req: NextRequest) {
  const { id, template, clozes } = await req.json();
  const card = await db.clozeCard.update({
    where: { id },
    data: { template, clozes: JSON.stringify(clozes || []) },
  });
  return NextResponse.json(card);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.clozeCard.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
