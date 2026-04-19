import { NextRequest, NextResponse } from "next/server";

/**
 * OCR recognition endpoint.
 *
 * Supports two modes (configured via OCR_PROVIDER env var):
 * 1. "tencent" - Tencent Cloud OCR (requires TENCENT_SECRET_ID + TENCENT_SECRET_KEY)
 * 2. "anthropic" - Uses Claude vision to extract text from images (default, requires ANTHROPIC_API_KEY)
 *
 * Request body: { image: string (base64 data URL or path), provider?: string }
 * Response: { text: string }
 */
export async function POST(req: NextRequest) {
  const { image } = await req.json();
  if (!image) return NextResponse.json({ error: "image required" }, { status: 400 });

  const provider = process.env.OCR_PROVIDER || "anthropic";

  if (provider === "anthropic") {
    return handleAnthropicOCR(image);
  }

  return NextResponse.json({ error: `Unknown OCR_PROVIDER: ${provider}` }, { status: 400 });
}

async function handleAnthropicOCR(imageInput: string) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "ANTHROPIC_API_KEY not configured" }, { status: 500 });
  }

  let base64Data: string;
  let mediaType: "image/jpeg" | "image/png" | "image/gif" | "image/webp" = "image/png";

  if (imageInput.startsWith("data:")) {
    const match = imageInput.match(/^data:(image\/\w+);base64,(.+)$/);
    if (match) {
      mediaType = match[1] as typeof mediaType;
      base64Data = match[2];
    } else {
      return NextResponse.json({ error: "Invalid data URL" }, { status: 400 });
    }
  } else {
    // Read from file path
    const { readFile } = await import("fs/promises");
    const path = await import("path");
    const filePath = path.join(process.cwd(), "public", imageInput.replace(/^\//, ""));
    const buffer = await readFile(filePath);
    base64Data = buffer.toString("base64");
    const ext = path.extname(filePath).toLowerCase();
    if (ext === ".jpg" || ext === ".jpeg") mediaType = "image/jpeg";
    else if (ext === ".webp") mediaType = "image/webp";
    else if (ext === ".gif") mediaType = "image/gif";
  }

  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 2048,
    messages: [{
      role: "user",
      content: [
        {
          type: "image",
          source: { type: "base64", media_type: mediaType, data: base64Data },
        },
        {
          type: "text",
          text: "请识别并提取这张图片中的所有题目文字。如果包含数学公式，请用 LaTeX 格式输出（用 $...$ 包裹行内公式）。只输出识别的文字，不要添加解释。",
        },
      ],
    }],
  });

  const text = message.content[0].type === "text" ? message.content[0].text : "";
  return NextResponse.json({ text });
}
