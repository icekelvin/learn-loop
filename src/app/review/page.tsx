"use client";

import { useEffect, useState, useCallback } from "react";
import { KatexRenderer } from "@/components/KatexRenderer";
import Link from "next/link";

interface Subject {
  id: string;
  name: string;
  color: string;
}

interface Mistake {
  id: string;
  content: string;
  answer: string;
  analysis: string;
  images: string;
  subject: Subject;
}

interface ReviewCard {
  id: string;
  due: string;
  state: number;
  reps: number;
  mistake: Mistake;
}

export default function ReviewPage() {
  const [cards, setCards] = useState<ReviewCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    fetch("/api/review")
      .then((r) => r.json())
      .then((data) => {
        setCards(data);
        setLoading(false);
        if (data.length === 0) setFinished(true);
      });
  }, []);

  async function handleRate(rating: number) {
    if (!cards[currentIndex]) return;
    await fetch(`/api/review/${cards[currentIndex].id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cardId: cards[currentIndex].id, rating }),
    });

    if (currentIndex + 1 < cards.length) {
      setCurrentIndex((i) => i + 1);
      setShowAnswer(false);
    } else {
      setFinished(true);
    }
  }

  // Keyboard shortcuts: Space to show answer, 1-4 to rate
  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        if (!showAnswer) setShowAnswer(true);
      }
      if (showAnswer) {
        const key = parseInt(e.key);
        if (key >= 1 && key <= 4) handleRate(key);
      }
    },
    [showAnswer, cards, currentIndex],
  );

  useEffect(() => {
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onKeyDown]);

  if (loading) return <div className="py-20 text-center text-muted-foreground">加载中...</div>;

  if (finished) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="mb-4 text-6xl">&#127881;</p>
        <h2 className="mb-2 text-2xl font-bold">今日复习完成！</h2>
        <p className="text-muted-foreground">没有待复习的错题，明天再来吧</p>
        <Link href="/" className="mt-6 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          返回首页
        </Link>
      </div>
    );
  }

  const card = cards[currentIndex];
  if (!card) return null;

  const imageList: string[] = JSON.parse(card.mistake.images || "[]");

  return (
    <div className="mx-auto max-w-2xl">
      {/* Progress */}
      <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          进度 {currentIndex + 1} / {cards.length}
        </span>
        <span>
          按空格显示答案，按 1-4 评分
        </span>
      </div>

      {/* Progress bar */}
      <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
        />
      </div>

      {/* Card */}
      <div className="rounded-xl border bg-card p-8 shadow-sm">
        {/* Subject tag */}
        <div className="mb-4">
          <span
            className="rounded px-2 py-0.5 text-xs font-medium text-white"
            style={{ backgroundColor: card.mistake.subject.color }}
          >
            {card.mistake.subject.name}
          </span>
        </div>

        {/* Question */}
        <KatexRenderer content={card.mistake.content} className="mb-4 text-lg" />

        {imageList.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-3">
            {imageList.map((url: string, i: number) => (
              <img key={i} src={url} alt={`图片 ${i + 1}`} className="max-h-64 rounded-lg border" />
            ))}
          </div>
        )}

        {/* Answer section */}
        {!showAnswer ? (
          <button
            onClick={() => setShowAnswer(true)}
            className="mt-4 w-full rounded-lg bg-primary py-3 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
          >
            显示答案
          </button>
        ) : (
          <div>
            <div className="mt-6 border-t pt-4">
              {card.mistake.answer && (
                <>
                  <h4 className="mb-2 text-sm font-semibold text-green-600">答案</h4>
                  <KatexRenderer content={card.mistake.answer} className="mb-4 text-sm" />
                </>
              )}
              {card.mistake.analysis && (
                <>
                  <h4 className="mb-2 text-sm font-semibold text-blue-600">解析</h4>
                  <KatexRenderer content={card.mistake.analysis} className="mb-4 text-sm" />
                </>
              )}
            </div>

            {/* Rating buttons */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              <button
                onClick={() => handleRate(1)}
                className="rounded-lg border border-red-200 bg-red-50 py-3 text-sm font-medium text-red-600 hover:bg-red-100"
              >
                1 - 完全忘了
              </button>
              <button
                onClick={() => handleRate(2)}
                className="rounded-lg border border-orange-200 bg-orange-50 py-3 text-sm font-medium text-orange-600 hover:bg-orange-100"
              >
                2 - 有点模糊
              </button>
              <button
                onClick={() => handleRate(3)}
                className="rounded-lg border border-green-200 bg-green-50 py-3 text-sm font-medium text-green-600 hover:bg-green-100"
              >
                3 - 答对了
              </button>
              <button
                onClick={() => handleRate(4)}
                className="rounded-lg border border-blue-200 bg-blue-50 py-3 text-sm font-medium text-blue-600 hover:bg-blue-100"
              >
                4 - 很熟练
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
