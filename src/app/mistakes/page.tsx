import { db } from "@/lib/db";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { MistakeList } from "./MistakeList";

export const dynamic = "force-dynamic";

export default async function MistakesPage() {
  const subjects = await db.subject.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">错题本</h1>
        <Link
          href="/mistakes/new"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          <Plus className="size-4" />
          添加错题
        </Link>
      </div>
      <MistakeList subjects={subjects} />
    </div>
  );
}
