"use client";

import { useEffect, useState } from "react";
import { KatexRenderer } from "@/components/KatexRenderer";
import Link from "next/link";

interface Subject { id: string; name: string; color: string; }
interface Mistake { id: string; content: string; subject: Subject; }

interface ClozeCardData {
  id: string;
  template: string;
  clozes: string;
  mistakeId: string;
  mistake: { id: string; content: string; subject: Subject };
}

export default function ClozePage() {
  const [cards, setCards] = useState<ClozeCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cloze").then((r) => r.json()).then((data) => {
      setCards(data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="py-20 text-center text-muted-foreground">加载中...</div>;

  if (cards.length === 0) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold">挖空练习</h1>
        <p className="py-12 text-center text-muted-foreground">
          暂无挖空卡片，请先在错题详情页创建
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">挖空练习</h1>
      <p className="mb-4 text-sm text-muted-foreground">共 {cards.length} 张卡片，点击错题进行挖空复习</p>
      <div className="space-y-3">
        {cards.map((card) => (
          <Link key={card.id} href={`/mistakes/${card.mistakeId}`} className="block rounded-xl border bg-card p-4 transition hover:bg-accent">
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded px-2 py-0.5 text-xs font-medium text-white" style={{ backgroundColor: card.mistake.subject.color }}>{card.mistake.subject.name}</span>
            </div>
            <KatexRenderer content={card.template} className="text-sm" />
          </Link>
        ))}
      </div>
    </div>
  );
}
