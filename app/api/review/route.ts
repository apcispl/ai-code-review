import { NextResponse } from "next/server";

import type { Language, ReviewRequest } from "@/src/features/review/review.types";
import { reviewCode } from "@/src/services/ai/provider";

const MAX_CODE_CHARS = 40_000;

function isLanguage(value: unknown): value is Language {
  return value === "javascript" || value === "typescript";
}

function jsonError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  if (!body || typeof body !== "object") return jsonError(400, "Invalid body");
  const { code, language } = body as Partial<ReviewRequest>;

  if (typeof code !== "string" || code.trim().length === 0) {
    return jsonError(400, "Missing `code`");
  }

  if (code.length > MAX_CODE_CHARS) {
    return jsonError(413, `Code too large (max ${MAX_CODE_CHARS} chars)`);
  }

  if (!isLanguage(language)) {
    return jsonError(400, "Missing/invalid `language` (javascript|typescript)");
  }

  try {
    const { provider, response } = await reviewCode({ code, language });
    return NextResponse.json(response, { headers: { "x-ai-provider": provider } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return jsonError(500, message);
  }
}
