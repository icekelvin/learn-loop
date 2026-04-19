"use client";

import { useState } from "react";

interface WeakPoint {
  subject: string;
  knowledge_point: string;
  count: number;
  severity: string;
  suggestion: string;
}

interface Report {
  weak_points: WeakPoint[];
  overall_assessment: string;
  study_plan: string[];
}

export default function ReportPage() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function generateReport() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai/report", { method: "POST" });
      if (res.ok) {
        setReport(await res.json());
      } else {
        const data = await res.json();
        setError(data.error || "生成报告失败");
      }
    } catch {
      setError("网络错误");
    } finally {
      setLoading(false);
    }
  }

  const severityColors: Record<string, string> = {
    high: "bg-red-100 text-red-700",
    medium: "bg-yellow-100 text-yellow-700",
    low: "bg-green-100 text-green-700",
  };
  const severityLabels: Record<string, string> = { high: "高", medium: "中", low: "低" };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-2xl font-bold">AI 薄弱点报告</h1>

      {!report && !loading && (
        <div className="rounded-xl border bg-card p-8 text-center">
          <p className="mb-4 text-muted-foreground">基于你的错题记录，AI 将分析薄弱知识点并给出学习建议</p>
          <button
            onClick={generateReport}
            className="rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            生成报告
          </button>
          {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
        </div>
      )}

      {loading && (
        <div className="py-20 text-center text-muted-foreground">AI 正在分析你的错题记录...</div>
      )}

      {report && !loading && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">分析报告</h2>
            <button onClick={generateReport} className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-accent">重新生成</button>
          </div>

          {report.overall_assessment && (
            <div className="rounded-xl border bg-card p-4">
              <h3 className="mb-2 text-sm font-medium text-muted-foreground">整体评价</h3>
              <p className="text-sm">{report.overall_assessment}</p>
            </div>
          )}

          {report.weak_points.length > 0 && (
            <div className="rounded-xl border bg-card p-4">
              <h3 className="mb-3 text-sm font-medium text-muted-foreground">薄弱知识点</h3>
              <div className="space-y-3">
                {report.weak_points.map((wp, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
                    <span className={`mt-0.5 rounded px-2 py-0.5 text-xs font-medium ${severityColors[wp.severity] || "bg-muted"}`}>
                      {severityLabels[wp.severity] || wp.severity}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{wp.subject}</span>
                        <span className="font-medium">{wp.knowledge_point}</span>
                        <span className="text-xs text-muted-foreground">({wp.count} 次)</span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{wp.suggestion}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {report.study_plan.length > 0 && (
            <div className="rounded-xl border bg-card p-4">
              <h3 className="mb-3 text-sm font-medium text-muted-foreground">本周学习建议</h3>
              <ol className="space-y-2">
                {report.study_plan.map((task, i) => (
                  <li key={i} className="flex gap-2 text-sm">
                    <span className="font-medium text-primary">{i + 1}.</span>
                    <span>{task}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
