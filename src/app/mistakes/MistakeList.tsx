"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { KatexRenderer } from "@/components/KatexRenderer";
import { Search as SearchIcon } from "lucide-react";
import type { MistakeListItem, Subject } from "@/lib/types";
import { DIFFICULTIES, ERROR_TYPES, DIFFICULTY_LABELS, ERROR_TYPE_LABELS } from "@/lib/constants";

export function MistakeList({ subjects }: { subjects: Subject[] }) {
  const [mistakes, setMistakes] = useState<MistakeListItem[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [errorType, setErrorType] = useState("");
  const [search, setSearch] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const fetchMistakes = useCallback(async (params: URLSearchParams) => {
    const res = await fetch(`/api/mistakes?${params}`);
    if (res.ok) setMistakes(await res.json());
  }, []);

  // Debounced search + instant filter changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (subjectId) params.set("subjectId", subjectId);
    if (difficulty) params.set("difficulty", difficulty);
    if (errorType) params.set("errorType", errorType);
    if (search) params.set("search", search);

    clearTimeout(debounceRef.current ?? undefined);
    if (search) {
      debounceRef.current = setTimeout(() => fetchMistakes(params), 300);
    } else {
      fetchMistakes(params);
    }
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [subjectId, difficulty, errorType, search, fetchMistakes]);

  async function handleDelete(id: string) {
    if (!confirm("确定删除这道错题？")) return;
    await fetch(`/api/mistakes/${id}`, { method: "DELETE" });
    setMistakes((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">全部科目</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">全部难度</option>
          {DIFFICULTIES.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
        <select
          value={errorType}
          onChange={(e) => setErrorType(e.target.value)}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">全部类型</option>
          {ERROR_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索题目..."
            className="rounded-lg border border-input bg-background py-2 pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      {mistakes.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">暂无错题，点击右上角添加</p>
      ) : (
        <div className="space-y-3">
          {mistakes.map((m) => (
            <div key={m.id} className="rounded-xl border bg-card p-4">
              <div className="mb-2 flex items-center gap-2">
                <span
                  className="rounded px-2 py-0.5 text-xs font-medium text-white"
                  style={{ backgroundColor: m.subject.color }}
                >
                  {m.subject.name}
                </span>
                <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {DIFFICULTY_LABELS[m.difficulty] || m.difficulty}
                </span>
                <span className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                  {ERROR_TYPE_LABELS[m.errorType] || m.errorType}
                </span>
                {m.knowledgePoint && (
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                    {m.knowledgePoint}
                  </span>
                )}
                <span className="ml-auto text-xs text-muted-foreground">
                  {new Date(m.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </div>
              <KatexRenderer content={m.content} className="mb-2 line-clamp-2 text-sm" />
              <div className="flex gap-2">
                <Link href={`/mistakes/${m.id}`} className="text-xs text-primary hover:underline">查看详情</Link>
                <button onClick={() => handleDelete(m.id)} className="text-xs text-destructive hover:underline">删除</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
