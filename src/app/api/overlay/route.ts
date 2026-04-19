import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { mistakeId, imageUrl, blocks } = await req.json();
  if (!mistakeId || !imageUrl) {
    return NextResponse.json({ error: "mistakeId and imageUrl required" }, { status: 400 });
  }
  const overlay = await db.imageOverlay.create({
    data: { mistakeId, imageUrl, blocks: JSON.stringify(blocks || []) },
  });
  return NextResponse.json(overlay, { status: 201 });
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const mistakeId = searchParams.get("mistakeId");
  if (mistakeId) {
    const overlays = await db.imageOverlay.findMany({ where: { mistakeId } });
    return NextResponse.json(overlays);
  }
  const overlays = await db.imageOverlay.findMany({ include: { mistake: { include: { subject: true } } } });
  return NextResponse.json(overlays);
}

export async function PUT(req: NextRequest) {
  const { id, blocks } = await req.json();
  const overlay = await db.imageOverlay.update({
    where: { id },
    data: { blocks: JSON.stringify(blocks || []) },
  });
  return NextResponse.json(overlay);
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await db.imageOverlay.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
