import type {
  ReviewRequest,
  ReviewResponse,
} from "@/src/features/review/review.types";

const DEFAULT_GEMINI_MODEL = "gemini-2.0-flash";

function extractGeminiText(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const d = data as { candidates?: unknown };
  if (!Array.isArray(d.candidates) || d.candidates.length === 0) return undefined;

  const first = d.candidates[0];
  if (!first || typeof first !== "object") return undefined;
  const c = first as { content?: unknown };

  if (!c.content || typeof c.content !== "object") return undefined;
  const content = c.content as { parts?: unknown };
  if (!Array.isArray(content.parts) || content.parts.length === 0) return undefined;

  let out = "";
  for (const part of content.parts) {
    if (part && typeof part === "object") {
      const p = part as { text?: unknown };
      if (typeof p.text === "string") out += p.text;
    }
  }

  return out.length > 0 ? out : undefined;
}

function tryParseJsonObject(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf("{");
    const end = text.lastIndexOf("}");
    if (start === -1 || end === -1 || end <= start) {
      throw new Error("Model did not return valid JSON");
    }
    return JSON.parse(text.slice(start, end + 1));
  }
}

function isReviewResponse(value: unknown): value is ReviewResponse {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;

  if (typeof v.summary !== "string") return false;
  if (typeof v.improvedCode !== "string") return false;
  if (!Array.isArray(v.issues)) return false;

  for (const issue of v.issues) {
    if (!issue || typeof issue !== "object") return false;
    const i = issue as Record<string, unknown>;
    if (
      i.category !== "bug" &&
      i.category !== "security" &&
      i.category !== "optimization"
    )
      return false;
    if (i.severity !== "low" && i.severity !== "medium" && i.severity !== "high")
      return false;
    if (typeof i.title !== "string") return false;
    if (typeof i.explanation !== "string") return false;
    if (typeof i.suggestion !== "undefined" && typeof i.suggestion !== "string")
      return false;
  }

  return true;
}

export async function reviewWithGemini(input: ReviewRequest): Promise<ReviewResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

  const model = process.env.GEMINI_MODEL ?? DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const systemInstruction = [
    "You are an expert JavaScript/TypeScript code reviewer.",
    "Return a single JSON object ONLY (no markdown, no code fences, no extra text).",
    "Focus on: bugs, security issues, optimizations, clarity.",
    "Also generate an improved version of the code.",
    "",
    "Output must match exactly:",
    "{ summary: string, issues: { category: 'bug'|'security'|'optimization', severity: 'low'|'medium'|'high', title: string, explanation: string, suggestion?: string }[], improvedCode: string }",
    "",
    "Be concise and actionable.",
    "Ensure improvedCode preserves behavior and matches the requested language.",
  ].join("\n");

  const userPrompt = [`Language: ${input.language}`, "", "Code:", input.code].join(
    "\n",
  );

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemInstruction}\n\n${userPrompt}` }],
        },
      ],
      generationConfig: { temperature: 0.2 },
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gemini request failed (${res.status}): ${text.slice(0, 500)}`);
  }

  const data: unknown = await res.json();
  const text = extractGeminiText(data);
  if (!text) throw new Error("Gemini returned no text output");

  const parsed = tryParseJsonObject(text);
  if (!isReviewResponse(parsed)) {
    throw new Error("Gemini JSON did not match expected schema");
  }

  return parsed;
}

