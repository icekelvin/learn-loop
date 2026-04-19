export const DIFFICULTIES = [
  { value: "easy", label: "简单" },
  { value: "medium", label: "中等" },
  { value: "hard", label: "困难" },
] as const;

export const ERROR_TYPES = [
  { value: "concept", label: "概念不清" },
  { value: "careless", label: "粗心失误" },
  { value: "method", label: "方法错误" },
  { value: "unknown", label: "不会做" },
] as const;

export const DIFFICULTY_LABELS: Record<string, string> = Object.fromEntries(
  DIFFICULTIES.map((d) => [d.value, d.label]),
);

export const ERROR_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  ERROR_TYPES.map((e) => [e.value, e.label]),
);

export const STATE_LABELS: Record<number, string> = {
  0: "新题",
  1: "学习中",
  2: "复习中",
  3: "重新学习",
};

export const FSRS_STATES = { New: 0, Learning: 1, Review: 2, Relearning: 3 } as const;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const MAX_UPLOAD_SIZE = 10 * 1024 * 1024; // 10MB
