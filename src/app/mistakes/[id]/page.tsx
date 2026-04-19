"use client";

import { useEffect, useState, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { KatexRenderer } from "@/components/KatexRenderer";
import type { MistakeDetail, Subject } from "@/lib/types";
import { DIFFICULTIES, ERROR_TYPES, DIFFICULTY_LABELS, ERROR_TYPE_LABELS, STATE_LABELS } from "@/lib/constants";

export default function MistakeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [mistake, setMistake] = useState<MistakeDetail | null>(null);
  const [editing, setEditing] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [subjectId, setSubjectId] = useState("");
  const [content, setContent] = useState("");
  const [answer, setAnswer] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [errorType, setErrorType] = useState("");
  const [source, setSource] = useState("");
  const [knowledgePoint, setKnowledgePoint] = useState("");
  const [aiResult, setAiResult] = useState<{ errorAnalysis: string; knowledgePoints: string[]; suggestion: string; similarTopics: string[] } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`/api/mistakes/${id}`).then((r) => r.json()),
      fetch("/api/subjects").then((r) => r.json()),
    ]).then(([data, subs]) => {
      setMistake(data);
      setSubjects(subs);
      setSubjectId(data.subjectId);
      setContent(data.content);
      setAnswer(data.answer);
      setAnalysis(data.analysis);
      setDifficulty(data.difficulty);
      setErrorType(data.errorType);
      setSource(data.source);
      setKnowledgePoint(data.knowledgePoint);
    });
  }, [id]);

  async function handleSave() {
    const res = await fetch(`/api/mistakes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subjectId, content, answer, analysis, difficulty, errorType, source, knowledgePoint, images: [],
      }),
    });
    if (res.ok) {
      setMistake(await res.json());
      setEditing(false);
    }
  }

  async function handleDelete() {
    if (!confirm("确定删除这道错题？")) return;
    await fetch(`/api/mistakes/${id}`, { method: "DELETE" });
    router.push("/mistakes");
  }

  async function handleAiAnalyze() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mistakeId: id }),
      });
      if (res.ok) setAiResult(await res.json());
    } finally {
      setAiLoading(false);
    }
  }

  if (!mistake) return <div className="text-muted-foreground">加载中...</div>;

  const imageList: string[] = JSON.parse(mistake.images || "[]");

  if (editing) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-2xl font-bold">编辑错题</h1>
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">科目</label>
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
              {subjects.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">题目内容</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={4} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">答案</label>
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={2} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">解析</label>
            <textarea value={analysis} onChange={(e) => setAnalysis(e.target.value)} rows={3} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-mono" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">难度</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                {DIFFICULTIES.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">错误原因</label>
              <select value={errorType} onChange={(e) => setErrorType(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm">
                {ERROR_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">知识点</label>
              <input value={knowledgePoint} onChange={(e) => setKnowledgePoint(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">来源</label>
              <input value={source} onChange={(e) => setSource(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleSave} className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90">保存</button>
            <button onClick={() => setEditing(false)} className="rounded-lg border px-6 py-2.5 text-sm font-medium hover:bg-accent">取消</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">错题详情</h1>
        <div className="flex gap-2">
          <button onClick={() => setEditing(true)} className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-accent">编辑</button>
          <button onClick={handleAiAnalyze} className="rounded-lg border border-purple-500 px-4 py-2 text-sm font-medium text-purple-600 hover:bg-purple-50 disabled:opacity-50" disabled={aiLoading}>{aiLoading ? "分析中..." : "AI 诊断"}</button>
          <button onClick={handleDelete} className="rounded-lg border border-destructive px-4 py-2 text-sm font-medium text-destructive hover:bg-red-50">删除</button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <span className="rounded px-2 py-0.5 text-xs font-medium text-white" style={{ backgroundColor: mistake.subject.color }}>{mistake.subject.name}</span>
        <span className="rounded bg-muted px-2 py-0.5 text-xs">{DIFFICULTY_LABELS[mistake.difficulty]}</span>
        <span className="rounded bg-muted px-2 py-0.5 text-xs">{ERROR_TYPE_LABELS[mistake.errorType]}</span>
        {mistake.knowledgePoint && <span className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600">{mistake.knowledgePoint}</span>}
        {mistake.source && <span className="rounded bg-muted px-2 py-0.5 text-xs">{mistake.source}</span>}
      </div>

      <div className="rounded-xl border bg-card p-6">
        <h3 className="mb-2 text-sm font-medium text-muted-foreground">题目</h3>
        <KatexRenderer content={mistake.content} className="mb-4" />

        {imageList.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-3">
            {imageList.map((url, i) => (
              <img key={i} src={url} alt={`图片 ${i + 1}`} className="max-h-48 rounded-lg border" />
            ))}
          </div>
        )}

        {mistake.answer && (
          <>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">答案</h3>
            <KatexRenderer content={mistake.answer} className="mb-4 rounded-lg bg-green-50 p-3 text-sm" />
          </>
        )}

        {mistake.analysis && (
          <>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">解析</h3>
            <KatexRenderer content={mistake.analysis} className="rounded-lg bg-blue-50 p-3 text-sm" />
          </>
        )}
      </div>

      {mistake.fsrCard && (
        <div className="mt-4 rounded-xl border bg-card p-4">
          <h3 className="mb-2 text-sm font-medium text-muted-foreground">复习状态</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">状态</p>
              <p className="font-medium">{STATE_LABELS[mistake.fsrCard.state] || "未知"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">复习次数</p>
              <p className="font-medium">{mistake.fsrCard.reps} 次</p>
            </div>
            <div>
              <p className="text-muted-foreground">下次复习</p>
              <p className="font-medium">{new Date(mistake.fsrCard.due).toLocaleDateString("zh-CN")}</p>
            </div>
          </div>
        </div>
      )}

      {aiResult && (
        <div className="mt-4 rounded-xl border border-purple-200 bg-purple-50/50 p-4">
          <h3 className="mb-2 text-sm font-medium text-purple-700">AI 错因诊断</h3>
          {aiResult.errorAnalysis && (
            <div className="mb-3"><h4 className="mb-1 text-xs font-medium text-purple-600">错误原因分析</h4><p className="text-sm">{aiResult.errorAnalysis}</p></div>
          )}
          {aiResult.knowledgePoints.length > 0 && (
            <div className="mb-3"><h4 className="mb-1 text-xs font-medium text-purple-600">涉及知识点</h4>
              <div className="flex flex-wrap gap-1.5">{aiResult.knowledgePoints.map((kp: string, i: number) => (<span key={i} className="rounded bg-purple-100 px-2 py-0.5 text-xs text-purple-700">{kp}</span>))}</div>
            </div>
          )}
          {aiResult.suggestion && (
            <div className="mb-3"><h4 className="mb-1 text-xs font-medium text-purple-600">学习建议</h4><p className="text-sm">{aiResult.suggestion}</p></div>
          )}
          {aiResult.similarTopics.length > 0 && (
            <div><h4 className="mb-1 text-xs font-medium text-purple-600">建议复习的相关知识点</h4>
              <div className="flex flex-wrap gap-1.5">{aiResult.similarTopics.map((t: string, i: number) => (<span key={i} className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600">{t}</span>))}</div>
            </div>
          )}
        </div>
      )}

      <p className="mt-4 text-xs text-muted-foreground">
        创建于 {new Date(mistake.createdAt).toLocaleString("zh-CN")}
      </p>
    </div>
  );
}
