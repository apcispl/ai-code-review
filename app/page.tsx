"use client";

import { useMemo, useState } from "react";

import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { Container } from "@/src/components/ui/Container";
import { CopyButton } from "@/src/components/ui/CopyButton";
import { Select } from "@/src/components/ui/Select";
import { Textarea } from "@/src/components/ui/Textarea";

import type {
  Language,
  ReviewRequest,
  ReviewResponse,
  Severity,
} from "@/src/features/review/review.types";

const SAMPLE_CODE_TS = `type User = { id: string; email?: string };

export function getEmailDomain(user: User) {
  return user.email!.split("@")[1].toLowerCase();
}

export async function fetchUser(id: string) {
  const res = await fetch("/api/user?id=" + id);
  return res.json();
}`;

function pillClassName(severity: Severity) {
  switch (severity) {
    case "high":
      return "border-red-500/30 bg-red-500/10 text-red-200";
    case "medium":
      return "border-amber-500/30 bg-amber-500/10 text-amber-200";
    case "low":
    default:
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-200";
  }
}

export default function Home() {
  const [language, setLanguage] = useState<Language>("typescript");
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewResponse | null>(null);

  const canReview = useMemo(() => code.trim().length > 0, [code]);

  async function handleReview() {
    if (!canReview || isLoading) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload: ReviewRequest = { code, language };
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as
        | ReviewResponse
        | { error?: string }
        | null;

      if (!res.ok) {
        const message =
          (data && typeof data === "object" && "error" in data && data.error) ||
          `Request failed (${res.status})`;
        setError(message);
        return;
      }

      if (!data || typeof data !== "object" || !("summary" in data)) {
        setError("Unexpected API response");
        return;
      }

      setResult(data as ReviewResponse);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  const bugs = result?.issues.filter((i) => i.category === "bug") ?? [];
  const security = result?.issues.filter((i) => i.category === "security") ?? [];
  const optimizations =
    result?.issues.filter((i) => i.category === "optimization") ?? [];

  function issuesToText(title: string, issues: typeof bugs) {
    const lines: string[] = [title];
    if (issues.length === 0) {
      lines.push("- None");
      return lines.join("\n");
    }

    for (const issue of issues) {
      lines.push(`- [] `);
      lines.push(`  `);
      if (issue.suggestion) lines.push(`  Suggestion: `);
    }

    return lines.join("\n");
  }

  return (
    <div className="min-h-full flex flex-col bg-[#0b0f17] text-zinc-100">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(1200px_circle_at_20%_10%,rgba(99,102,241,0.18),transparent_55%),radial-gradient(900px_circle_at_90%_30%,rgba(16,185,129,0.14),transparent_52%),radial-gradient(700px_circle_at_40%_90%,rgba(236,72,153,0.10),transparent_55%)]"
      />

      <Container className="relative flex-1 py-10 sm:py-14">
        <header className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-zinc-200 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            JavaScript / TypeScript reviewer
          </div>
          <h1 className="mt-5 text-balance text-3xl font-semibold tracking-tight sm:text-5xl">
            AI Code Reviewer
          </h1>
          <p className="mt-3 text-pretty text-base leading-7 text-zinc-300 sm:text-lg">
            Paste code, get bugs and security issues flagged, and receive an
            improved version — with clear explanations.
          </p>
        </header>

        <main className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-2 lg:gap-8">
          <Card
            title="Code input"
            description="Paste JavaScript/TypeScript and click Review."
            footer={
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  className="text-sm font-medium text-zinc-300 hover:text-white disabled:opacity-50"
                  onClick={() => {
                    setLanguage("typescript");
                    setCode(SAMPLE_CODE_TS);
                  }}
                  disabled={isLoading}
                >
                  Use sample code
                </button>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Select
                    label="Language"
                    value={language}
                    onChange={(v) => setLanguage(v as Language)}
                    options={[
                      { label: "TypeScript", value: "typescript" },
                      { label: "JavaScript", value: "javascript" },
                    ]}
                    disabled={isLoading}
                  />
                  <Button
                    onClick={handleReview}
                    disabled={!canReview}
                    loading={isLoading}
                  >
                    Review code
                  </Button>
                </div>
              </div>
            }
          >
            <Textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Paste your code here…"
              className="min-h-[320px] font-mono"
              spellCheck={false}
            />
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-400">
              <span>Tip: don’t paste secrets (API keys, tokens).</span>
              <span>{code.trim().length.toLocaleString()} chars</span>
            </div>
          </Card>

          <Card title="Review output" description="Generated by `/api/review`.">
            {error && (
              <div className="mb-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-100">
                <div className="font-semibold text-red-100">Review failed</div>
                <div className="mt-1 text-red-100/90">{error}</div>
              </div>
            )}

            {!result ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-zinc-300">
                {isLoading ? (
                  <div className="space-y-3">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
                    <div className="h-4 w-full animate-pulse rounded bg-white/10" />
                    <div className="h-4 w-5/6 animate-pulse rounded bg-white/10" />
                    <div className="mt-4 h-4 w-2/3 animate-pulse rounded bg-white/10" />
                    <div className="h-4 w-full animate-pulse rounded bg-white/10" />
                    <div className="h-4 w-4/6 animate-pulse rounded bg-white/10" />
                  </div>
                ) : (
                  <p>
                    Click <span className="font-medium text-white">Review</span>{" "}
                    to generate a summary, findings, and improved code.
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-7">
                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">Summary</h3>
                    <CopyButton text={result.summary} label="Copy" />
                  </div>
                  <p className="mt-2 text-sm leading-7 text-zinc-300">
                    {result.summary}
                  </p>
                </section>

                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">Bugs</h3>
                    <CopyButton text={issuesToText("Bugs", bugs)} label="Copy" />
                  </div>
                  <ul className="mt-3 space-y-3">
                    {bugs.length === 0 ? (
                      <li className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                        No bugs detected.
                      </li>
                    ) : (
                      bugs.map((issue, idx) => (
                        <li
                          key={`${issue.title}-${idx}`}
                          className="rounded-2xl border border-white/10 bg-white/5 p-4"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${pillClassName(
                                issue.severity,
                              )}`}
                            >
                              {issue.severity.toUpperCase()}
                            </span>
                            <span className="text-sm font-semibold text-white">
                              {issue.title}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-7 text-zinc-300">
                            {issue.explanation}
                          </p>
                          {issue.suggestion && (
                            <p className="mt-2 text-sm leading-7 text-zinc-200">
                              <span className="font-semibold text-white">
                                Suggestion:
                              </span>{" "}
                              {issue.suggestion}
                            </p>
                          )}
                        </li>
                      ))
                    )}
                  </ul>
                </section>

                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">Security</h3>
                    <CopyButton text={issuesToText("Security", security)} label="Copy" />
                  </div>
                  <ul className="mt-3 space-y-3">
                    {security.length === 0 ? (
                      <li className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                        No security issues detected.
                      </li>
                    ) : (
                      security.map((issue, idx) => (
                        <li
                          key={`${issue.title}-${idx}`}
                          className="rounded-2xl border border-white/10 bg-white/5 p-4"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${pillClassName(
                                issue.severity,
                              )}`}
                            >
                              {issue.severity.toUpperCase()}
                            </span>
                            <span className="text-sm font-semibold text-white">
                              {issue.title}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-7 text-zinc-300">
                            {issue.explanation}
                          </p>
                          {issue.suggestion && (
                            <p className="mt-2 text-sm leading-7 text-zinc-200">
                              <span className="font-semibold text-white">
                                Suggestion:
                              </span>{" "}
                              {issue.suggestion}
                            </p>
                          )}
                        </li>
                      ))
                    )}
                  </ul>
                </section>

                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">Optimizations</h3>
                    <CopyButton text={issuesToText("Optimizations", optimizations)} label="Copy" />
                  </div>
                  <ul className="mt-3 space-y-3">
                    {optimizations.length === 0 ? (
                      <li className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                        No optimization suggestions.
                      </li>
                    ) : (
                      optimizations.map((issue, idx) => (
                        <li
                          key={`${issue.title}-${idx}`}
                          className="rounded-2xl border border-white/10 bg-white/5 p-4"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold ${pillClassName(
                                issue.severity,
                              )}`}
                            >
                              {issue.severity.toUpperCase()}
                            </span>
                            <span className="text-sm font-semibold text-white">
                              {issue.title}
                            </span>
                          </div>
                          <p className="mt-2 text-sm leading-7 text-zinc-300">
                            {issue.explanation}
                          </p>
                          {issue.suggestion && (
                            <p className="mt-2 text-sm leading-7 text-zinc-200">
                              <span className="font-semibold text-white">
                                Suggestion:
                              </span>{" "}
                              {issue.suggestion}
                            </p>
                          )}
                        </li>
                      ))
                    )}
                  </ul>
                </section>

                <section>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-white">
                      Improved code
                    </h3>
                    <CopyButton text={result.improvedCode} label="Copy" />
                  </div>
                  <pre className="mt-2 overflow-auto rounded-2xl border border-white/10 bg-black/40 p-4 text-xs leading-6 text-zinc-200">
                    <code>{result.improvedCode}</code>
                  </pre>
                </section>
              </div>
            )}
          </Card>
        </main>

        <footer className="mx-auto mt-10 max-w-2xl text-center text-xs text-zinc-400">
          Requests are sent to <span className="font-medium">/api/review</span>.
          Don’t paste secrets.
        </footer>
      </Container>
    </div>
  );
}
