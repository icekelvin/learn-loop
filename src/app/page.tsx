import { db } from "@/lib/db";
import Link from "next/link";
import { BookOpen, RotateCw, BookMarked, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [mistakeCount, dueCount, subjectCount] = await Promise.all([
    db.mistake.count(),
    db.fsrCard.count({ where: { due: { lte: new Date() } } }),
    db.subject.count(),
  ]);

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-foreground">错题本</h1>

      <div className="mb-8 grid grid-cols-3 gap-6">
        <div className="flex items-center gap-3 rounded-xl border bg-card p-6">
          <BookOpen className="size-8 text-primary" />
          <div>
            <p className="text-sm text-muted-foreground">总错题数</p>
            <p className="text-3xl font-bold">{mistakeCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border bg-card p-6">
          <RotateCw className="size-8 text-orange-500" />
          <div>
            <p className="text-sm text-muted-foreground">今日待复习</p>
            <p className="text-3xl font-bold">{dueCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border bg-card p-6">
          <BookMarked className="size-8 text-green-600" />
          <div>
            <p className="text-sm text-muted-foreground">科目数</p>
            <p className="text-3xl font-bold">{subjectCount}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <Link
          href="/mistakes/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          <Plus className="size-4" />
          添加错题
        </Link>
        {dueCount > 0 && (
          <Link
            href="/review"
            className="inline-flex items-center gap-2 rounded-lg border border-orange-500 bg-orange-50 px-6 py-3 text-sm font-medium text-orange-600 transition hover:bg-orange-100"
          >
            <RotateCw className="size-4" />
            开始复习 ({dueCount})
          </Link>
        )}
      </div>
    </div>
  );
}
