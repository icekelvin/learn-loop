"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Subject { id: string; name: string; color: string; }

interface OverlayData {
  id: string;
  imageUrl: string;
  blocks: string;
  mistakeId: string;
  mistake: { id: string; content: string; subject: Subject };
}

export default function OverlayPage() {
  const [overlays, setOverlays] = useState<OverlayData[]>([]);
  const [loading, setLoading] = useState(true);
  const [revealedBlocks, setRevealedBlocks] = useState<Record<string, Set<number>>>({});

  useEffect(() => {
    fetch("/api/overlay").then((r) => r.json()).then((data) => {
      setOverlays(data);
      setLoading(false);
    });
  }, []);

  function toggleBlock(overlayId: string, index: number) {
    setRevealedBlocks((prev) => {
      const set = new Set(prev[overlayId] || []);
      if (set.has(index)) set.delete(index);
      else set.add(index);
      return { ...prev, [overlayId]: set };
    });
  }

  if (loading) return <div className="py-20 text-center text-muted-foreground">加载中...</div>;

  if (overlays.length === 0) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold">图像遮挡练习</h1>
        <p className="py-12 text-center text-muted-foreground">暂无图像遮挡，请在错题详情页上传图片并添加遮挡块</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">图像遮挡练习</h1>
      <p className="mb-4 text-sm text-muted-foreground">点击遮挡块揭开/隐藏</p>
      <div className="space-y-6">
        {overlays.map((overlay) => {
          const blocks: Array<{ x: number; y: number; width: number; height: number; label: string }> = JSON.parse(overlay.blocks || "[]");
          const revealed = revealedBlocks[overlay.id] || new Set<number>();
          return (
            <div key={overlay.id} className="rounded-xl border bg-card p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded px-2 py-0.5 text-xs font-medium text-white" style={{ backgroundColor: overlay.mistake.subject.color }}>{overlay.mistake.subject.name}</span>
                <Link href={`/mistakes/${overlay.mistakeId}`} className="text-xs text-primary hover:underline">查看错题</Link>
              </div>
              <div className="relative inline-block">
                <img src={overlay.imageUrl} alt="遮挡练习" className="max-h-80 rounded-lg border" />
                {blocks.map((block, i) => (
                  <button
                    key={i}
                    onClick={() => toggleBlock(overlay.id, i)}
                    className="absolute border-2 border-dashed border-blue-400 bg-blue-100/80 text-xs font-medium text-blue-700 transition hover:bg-blue-200"
                    style={{
                      left: `${block.x}%`, top: `${block.y}%`,
                      width: `${block.width}%`, height: `${block.height}%`,
                      opacity: revealed.has(i) ? 0 : 1,
                    }}
                  >
                    {block.label || `区域 ${i + 1}`}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
