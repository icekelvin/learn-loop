"use client";

import { useEffect, useRef } from "react";
import katex from "katex";

interface KatexRendererProps {
  content: string;
  className?: string;
}

/**
 * Renders content with inline ($...$) and display ($$...$$) LaTeX.
 * Plain text outside LaTeX is rendered as-is.
 */
export function KatexRenderer({ content, className }: KatexRendererProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || !content) return;

    // Split content by $$...$$ (display) and $...$ (inline)
    const html = renderContent(content);
    ref.current.innerHTML = html;
  }, [content]);

  return <div ref={ref} className={className} />;
}

function renderContent(text: string): string {
  // First handle display math $$...$$, then inline $...$
  const parts = text.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith("$$") && part.endsWith("$$")) {
        const formula = part.slice(2, -2).trim();
        try {
          return katex.renderToString(formula, { displayMode: true, throwOnError: false });
        } catch {
          return `<code>${formula}</code>`;
        }
      }
      if (part.startsWith("$") && part.endsWith("$")) {
        const formula = part.slice(1, -1).trim();
        try {
          return katex.renderToString(formula, { displayMode: false, throwOnError: false });
        } catch {
          return `<code>${formula}</code>`;
        }
      }
      // Escape HTML and preserve newlines
      return part
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br/>");
    })
    .join("");
}
