import { db } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const subjects = await db.subject.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json(subjects);
}
