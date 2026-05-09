# API

V1 uses a single API route.

## `POST /api/review`

### Purpose
Accept JavaScript/TypeScript code and return a structured review:
- summary
- categorized issues (bugs / security / optimizations)
- improved code

### Request (JSON)

Recommended fields:
- `code: string` (required)
- `language: "typescript" | "javascript"` (required)
- `options?: { focus?: "balanced" | "security" | "bugs" | "performance" }`

### Response (JSON)

Recommended fields:
- `summary: string`
- `issues: Array<{ category, severity, title, explanation, suggestion? }>`
- `improvedCode: string`

### Status codes
- `200` success
- `400` invalid request (missing/too large)
- `429` rate limited (optional for later)
- `500` internal error / upstream error

### Validation rules (V1)
- Reject empty code
- Enforce max characters (decide a limit in implementation)

### Error handling
- Return a user-friendly message field.
- Never return stack traces to the client.

