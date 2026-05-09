import type {
  ReviewRequest,
  ReviewResponse,
} from "@/src/features/review/review.types";

const DEFAULT_OPENROUTER_MODEL = "openai/gpt-4o-mini";

function extractOpenRouterContent(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const d = data as { choices?: unknown };
  if (!Array.isArray(d.choices) || d.choices.length === 0) return undefined;

  const first = d.choices[0];
  if (!first || typeof first !== "object") return undefined;
  const c = first as { message?: unknown };

  if (!c.message || typeof c.message !== "object") return undefined;
  const msg = c.message as { content?: unknown };
  return typeof msg.content === "string" && msg.content.length > 0 ? msg.content : undefined;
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

export async function reviewWithOpenRouter(
  input: ReviewRequest,
): Promise<ReviewResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error("Missing OPENROUTER_API_KEY");

  const model = process.env.OPENROUTER_MODEL ?? DEFAULT_OPENROUTER_MODEL;
  const endpoint = "https://openrouter.ai/api/v1/chat/completions";

  const system = [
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

  const user = [`Language: ${input.language}`, "", "Code:", input.code].join("\n");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.OPENROUTER_SITE_URL ?? "http://localhost",
      "X-Title": process.env.OPENROUTER_APP_NAME ?? "AI Code Reviewer",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      temperature: 0.2,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`OpenRouter request failed (${res.status}): ${text.slice(0, 500)}`);
  }

  const data: unknown = await res.json();
  const text = extractOpenRouterContent(data);
  if (!text) throw new Error("OpenRouter returned no text output");

  const parsed = tryParseJsonObject(text);
  if (!isReviewResponse(parsed)) {
    throw new Error("OpenRouter JSON did not match expected schema");
  }

  return parsed;
}

