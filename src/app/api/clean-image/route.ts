import { NextRequest, NextResponse } from "next/server";

/**
 * Image cleaning endpoint using Claude vision.
 * Analyzes an image with handwritten answers and returns a clean version
 * description or text with answers removed.
 *
 * Request: { imageUrl: string }
 * Response: { cleanedText: string; hasAnswers: boolean }
 */
export async function POST(req: NextRequest) {
  const { imageUrl } = await req.json();
  if (!imageUrl) return NextResponse.json({ error: "imageUrl required" }, { status: 400 });

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY not configured" }, { status: 500 });
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  let base64Data: string;
  let mediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp" = "image/png";

  if (imageUrl.startsWith("data:")) {
    const match = imageUrl.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) { mediaType = match[1] as typeof mediaType; base64Data = match[2]; }
    else return NextResponse.json({ error: "Invalid data URL" }, { status: 400 });
  } else {
    const { readFile } = await import("fs/promises");
    const path = await import("path");
    const filePath = path.join(process.cwd(), "public", imageUrl.replace(/^\//, ""));
    const buffer = await readFile(filePath);
    base64Data = buffer.toString("base64");
    const ext = path.extname(filePath).toLowerCase();
    if (ext === ".jpg" || ext === ".jpeg") mediaType = "image/jpeg";
  }

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    messages: [{
      role: "user",
      content: [
        { type: "image", source: { type: "base64", media_type: mediaType, data: base64Data } },
        { type: "text", text: "请提取这张试卷图片中的题目内容（不包含手写的答案）。如果包含数学公式，请用 LaTeX 格式输出。只输出题目文字，不要任何解释或问候。" },
      ],
    }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  return NextResponse.json({ cleanedText: text, hasAnswers: true });
}
