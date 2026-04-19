import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function analyzeMistake(params: {
  content: string;
  answer: string;
  analysis: string;
  subject: string;
  errorType: string;
  difficulty: string;
  knowledgePoint: string;
}) {
  const prompt = `你是一位经验丰富的中学${params.subject}老师。请分析以下学生的错题，给出诊断报告。

## 错题信息
- 科目: ${params.subject}
- 难度: ${params.difficulty}
- 学生标记的错误原因: ${params.errorType}
- 知识点: ${params.knowledgePoint || "未标记"}

## 题目内容
${params.content}

## 正确答案
${params.answer || "未提供"}

## 原有解析
${params.analysis || "未提供"}

## 请输出以下内容（使用 JSON 格式）

1. **error_analysis**: 对错误原因的深入分析（为什么学生会做错，2-3 句话）
2. **knowledge_points**: 涉及的知识点列表（数组，每个是字符串）
3. **suggestion**: 针对性的学习建议（如何避免同类错误，2-3 句话）
4. **similar_topics**: 建议复习的相关知识点（数组）

请只输出 JSON，不要其他内容。`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  try {
    return JSON.parse(text);
  } catch {
    return { error_analysis: text, knowledge_points: [], suggestion: "", similar_topics: [] };
  }
}

export async function generateWeaknessReport(mistakes: Array<{
  content: string;
  subject: string;
  errorType: string;
  knowledgePoint: string;
  difficulty: string;
  createdAt: string;
}>) {
  const summary = mistakes.map((m, i) =>
    `${i + 1}. [${m.subject}] ${m.knowledgePoint || "未知知识点"} | ${m.errorType} | ${m.difficulty} | ${new Date(m.createdAt).toLocaleDateString("zh-CN")}`
  ).join("\n");

  const prompt = `你是一位中学学习顾问。根据以下学生的错题记录，生成一份薄弱点分析报告。

## 错题记录 (共 ${mistakes.length} 题)
${summary}

## 请输出以下内容（使用 JSON 格式）

1. **weak_points**: 薄弱知识点列表，每项包含:
   - subject: 科目
   - knowledge_point: 知识点
   - count: 出错次数
   - severity: "high" / "medium" / "low"
   - suggestion: 改进建议
2. **overall_assessment**: 整体评价（3-4 句话）
3. **study_plan**: 本周学习建议（按优先级排列的任务列表）

请只输出 JSON。`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  try {
    return JSON.parse(text);
  } catch {
    return { weak_points: [], overall_assessment: text, study_plan: [] };
  }
}
