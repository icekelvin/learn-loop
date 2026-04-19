"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { KatexRenderer } from "@/components/KatexRenderer";
import type { Subject } from "@/lib/types";
import { DIFFICULTIES, ERROR_TYPES } from "@/lib/constants";

export default function NewMistakePage() {
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [content, setContent] = useState("");
  const [answer, setAnswer] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [errorType, setErrorType] = useState("concept");
  const [source, setSource] = useState("");
  const [knowledgePoint, setKnowledgePoint] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  useEffect(() => {
    fetch("/api/subjects")
      .then((r) => r.json())
      .then(setSubjects);
  }, []);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (data.url) setImages((prev) => [...prev, data.url]);
    }
    setUploading(false);
    e.target.value = "";
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleOcr(file: File) {
    setOcrLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const res = await fetch("/api/ocr", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64 }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.text) setContent((prev) => prev ? prev + "\n" + data.text : data.text);
        }
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subjectId || !content.trim()) return;
    setSaving(true);
    await fetch("/api/mistakes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subjectId,
        content,
        images,
        answer,
        analysis,
        difficulty,
        errorType,
        source,
        knowledgePoint,
      }),
    });
    router.push("/mistakes");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold">添加错题</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Subject */}
        <div>
          <label className="mb-2 block text-sm font-medium">科目 *</label>
          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            required
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="">选择科目</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Content with KaTeX preview */}
        <div>
          <label className="mb-2 block text-sm font-medium">题目内容 *</label>
          <p className="mb-1 text-xs text-muted-foreground">
            支持 LaTeX 公式，用 $...$ 包裹行内公式，用 $$...$$ 包裹独立公式
          </p>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            required
            placeholder="例：已知 $f(x) = x^2 + 2x + 1$，求 $f(3)$ 的值。"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono"
          />
          {content && (
            <div className="mt-2 rounded-lg border bg-muted/50 p-3">
              <p className="mb-1 text-xs text-muted-foreground">预览：</p>
              <KatexRenderer content={content} className="text-sm" />
            </div>
          )}
        </div>

        {/* Images */}
        <div>
          <label className="mb-2 block text-sm font-medium">题目图片</label>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageUpload}
            disabled={uploading}
            className="text-sm"
          />
          {images.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-3">
              {images.map((url, i) => (
                <div key={url} className="relative">
                  <img
                    src={url}
                    alt={`题目图片 ${i + 1}`}
                    className="h-32 rounded-lg border object-cover"
                  />
                  <div className="absolute -right-2 -top-2 flex gap-1">
                    <button
                      type="button"
                      onClick={() => fetch(url).then(r=>r.blob()).then(b=>handleOcr(new File([b], "img.png")))}
                      className="flex size-6 items-center justify-center rounded-full bg-purple-500 text-xs text-white"
                      disabled={ocrLoading}
                      title="OCR 识别"
                    >OCR</button>
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="flex size-6 items-center justify-center rounded-full bg-destructive text-xs text-white"
                    >&times;</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {ocrLoading && <p className="mt-2 text-xs text-purple-500">正在识别图片文字...</p>}
        </div>

        {/* Answer */}
        <div>
          <label className="mb-2 block text-sm font-medium">答案</label>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            rows={2}
            placeholder="正确答案（支持 LaTeX 公式）"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono"
          />
        </div>

        {/* Analysis */}
        <div>
          <label className="mb-2 block text-sm font-medium">解析</label>
          <textarea
            value={analysis}
            onChange={(e) => setAnalysis(e.target.value)}
            rows={3}
            placeholder="解题思路、关键步骤（支持 LaTeX 公式）"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono"
          />
        </div>

        {/* Tags row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium">难度</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">错误原因</label>
            <select
              value={errorType}
              onChange={(e) => setErrorType(e.target.value)}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            >
              {ERROR_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium">知识点</label>
            <input
              type="text"
              value={knowledgePoint}
              onChange={(e) => setKnowledgePoint(e.target.value)}
              placeholder="例：二次函数"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium">来源</label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="例：期中考试"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={saving || !subjectId || !content.trim()}
            className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存错题"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-lg border px-6 py-2.5 text-sm font-medium transition hover:bg-accent"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
