# Architecture

This app follows `AGENTS.md`:

- Next.js App Router
- TypeScript everywhere
- Reusable components
- Separate UI and business logic
- Avoid unnecessary client components
- Proper loading/error handling

## Key idea: `app/` for routes, `src/` for app code

- `app/` contains route entries (`page.tsx`, `layout.tsx`, and API route handlers under `app/api/*`).
- `src/` contains reusable UI components, feature modules, services, and shared utilities.

## Proposed structure (V1)

```
app/
  api/
    review/
      route.ts
  page.tsx

src/
  components/
    ui/
    code/
  features/
    review/
  services/
    openai/
  lib/
  types/
```

## Separation of concerns

### UI layer
- Components in `src/components/*` render UI.
- Feature UI in `src/features/review/components/*` composes reusable components.

### Business logic layer
- `src/features/review/hooks/useReview.ts` orchestrates client-side review calls and local UI state.
- `src/services/openai/*` contains OpenAI-specific logic (prompt building + parsing).
- `app/api/review/route.ts` is the server boundary (validates input, calls service, returns typed JSON).

## Client vs server components

Default to **server components**.
Only use client components when needed for:
- form state
- button loading state
- clipboard interactions
- tab switching

## Data flow (V1)

1. User pastes code in UI.
2. Client calls `POST /api/review`.
3. Route handler validates request + calls OpenAI service.
4. Server returns structured JSON.
5. UI renders results (tabs/cards + code block + copy buttons).

