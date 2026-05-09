# AI Code Reviewer — Development Plan

Date: 2026-05-09

## 0) Summary

Build a beginner-friendly, modular AI Code Reviewer web app using **Next.js 16.2.6 App Router**, **TypeScript**, **Tailwind CSS**, and the **OpenAI API**.

V1 scope: **JavaScript/TypeScript** code only.

Core user story:
1) Paste code → 2) Click Review → 3) See AI feedback (bugs, security issues, optimizations, explanations) → 4) View improved code → 5) Copy results.

## 1) Goals & Non-Goals

### Goals
- Clean, modern, responsive UI
- Robust loading/error states
- Modular architecture (easy to extend)
- Safe-ish defaults: refuse obviously malicious requests, avoid leaking secrets
- Clear outputs grouped by category

### Non-goals (V1)
- GitHub repo import, PR review, or file tree browsing
- User accounts, saved history, database
- Multi-language (beyond JS/TS)
- Running code, executing untrusted snippets, or “auto-fixing” with commit actions

## 2) Suggested UI Flow

### Primary page: `/`
- Hero: app name + short tagline
- “Review your code” composer card:
  - Language selector (default `TypeScript`, options `TypeScript`/`JavaScript`)
  - Large textarea (paste code)
  - Optional fields (collapse/advanced): context, constraints (e.g., “Node 20”, “Next.js App Router”), desired focus (security/perf/readability)
  - Primary button: **Review** (loading state)

### Results section (same page)
- Tabs or stacked cards:
  - **Summary** (high-level)
  - **Bugs** (with severity)
  - **Security** (with severity)
  - **Optimizations** (perf, readability, DX)
  - **Improved code** (syntax-highlighted)
- Copy-to-clipboard buttons:
  - Copy summary
  - Copy improved code

### Error states
- Validation: “Please paste code”
- API error: show friendly message + retry
- Rate limit: suggest waiting / reducing text

## 3) Folder Structure (Proposed)

Keep routes in `app/`, app code under `src/`.

```
app/
  api/
    review/
      route.ts
  layout.tsx
  page.tsx
  globals.css

src/
  components/
    ui/
      Button.tsx
      Card.tsx
      Container.tsx
      Tabs.tsx
      Textarea.tsx
      Select.tsx
      Spinner.tsx
      CopyButton.tsx
    code/
      CodeBlock.tsx
  features/
    review/
      components/
        ReviewComposer.tsx
        ReviewResults.tsx
      hooks/
        useReview.ts
      review.schema.ts
      review.types.ts
  lib/
    env.ts
    fetcher.ts
    validators.ts
  services/
    openai/
      client.ts
      prompts.ts
      review.ts
  types/
    index.ts
  styles/
    (optional: extra css modules if needed)

docs/
  superpowers/
    specs/
      2026-05-09-ai-code-reviewer-development-plan.md
```

Notes:
- `src/components/ui` keeps reusable “design system” pieces.
- `src/features/review` is the vertical slice.
- `src/services/openai` isolates vendor/API logic.
- `app/api/review/route.ts` is the server entrypoint.

## 4) Component Architecture

### Reusable UI components
- `Container`: max-width + padding wrapper
- `Card`: title/description/footer layout
- `Button`: supports `loading`, `disabled`
- `Textarea`: consistent styles, error state
- `Select`: language dropdown
- `Tabs`: switch between result panels
- `Spinner`: used in button & skeleton areas
- `CopyButton`: clipboard + “Copied” toast micro-interaction

### Feature components
- `ReviewComposer`:
  - Manages textarea + options
  - Calls `useReview()`
- `ReviewResults`:
  - Renders result cards/tabs
  - Shows placeholder / skeleton during loading
- `CodeBlock`:
  - Syntax-highlighted display
  - Optional line numbers

## 5) API Architecture

### Route handler
- `POST /api/review`
  - Request JSON: code, language, options
  - Response JSON: structured review output

### Contracts
- Define request/response types in `src/features/review/review.types.ts`.
- Use runtime validation in the route:
  - Simple manual validation in V1 (beginner-friendly), or
  - (Optional) add `zod` later for stricter schema validation.

### Suggested response shape
Return structured data so the UI can render without parsing free-form text.

Example:
- `summary: string`
- `issues: { category: 'bug'|'security'|'optimization', severity: 'low'|'medium'|'high', title: string, explanation: string, suggestion?: string }[]`
- `improvedCode: string`
- `notes?: string[]`

### OpenAI integration boundary
- `src/services/openai/review.ts`:
  - Accepts request DTO
  - Builds prompt/messages
  - Calls OpenAI
  - Parses to typed response (JSON mode / structured output)

## 6) TypeScript Type Strategy

- Central DTOs:
  - `ReviewRequest`
  - `ReviewResponse`
  - `ReviewIssue`
  - `ReviewSeverity`
  - `ReviewCategory`
- Keep types in `src/features/review/review.types.ts`.
- Share types between client and server by importing them in both `app/api/...` and `src/features/...`.

## 7) Environment Variables

Use server-only env vars for API keys.

- `OPENAI_API_KEY` (required)
- `OPENAI_MODEL` (optional, default chosen in code)
- `OPENAI_MAX_TOKENS` (optional)

Recommended practice:
- Add `.env.example` documenting variables.
- In `src/lib/env.ts`, validate required vars at runtime (server side) and export helpers.

## 8) Development Phases (Beginner-friendly)

### Phase 1 — UI skeleton (no API)
- Build landing page UI (composer + results panels)
- Implement local “fake review” response for fast iteration
- Add loading state + disabled button
- Add copy-to-clipboard on placeholder code

Deliverable: great UI, deterministic demo.

### Phase 2 — API route + OpenAI integration
- Implement `POST /api/review`
- Add prompt that requests **structured JSON** output
- Handle errors (bad request, OpenAI errors, timeouts)

Deliverable: real AI review results.

### Phase 3 — Results quality
- Improve prompt instructions:
  - Security focus: common Node/JS issues
  - Bug detection: edge cases, types
  - Optimization: readability/perf
- Add “explain improvements” section
- Add improved code generation

Deliverable: useful, consistent outputs.

### Phase 4 — Polish & safeguards
- Input limits, warn on huge pastes
- Add “PII/secrets” warning and basic detection (simple regex checks)
- Better skeleton loading, subtle animations
- Optional: localStorage draft persistence

Deliverable: production-feeling UX.

### Phase 5 — Deployment
- Vercel deployment
- Configure env vars
- Add basic analytics (optional)

## 9) Deployment Considerations

- Vercel is simplest for Next.js.
- Ensure `OPENAI_API_KEY` is set as a server environment variable.
- Avoid exposing secrets:
  - Do not call OpenAI directly from client.
  - Always call from `app/api/review/route.ts`.
- Add request size guard to prevent abuse.

## 10) Security & Abuse Considerations (V1 practical)

- Rate limiting (optional later): use middleware or edge config.
- Add max input size (characters) and reject beyond threshold.
- Add content disclaimer:
  - “Do not paste secrets.”
  - “AI suggestions may be incorrect.”

## 11) Acceptance Criteria (V1)

- User can paste JS/TS code and click Review
- Button shows loading state during request
- Results render in structured sections
- Improved code displays with syntax highlighting
- Copy buttons work for at least summary and improved code
- Responsive layout on mobile and desktop

