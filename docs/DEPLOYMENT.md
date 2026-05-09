# Deployment

## Recommended platform

- Vercel (simplest for Next.js)

## Environment variables

Set these in your deployment environment:

- `OPENAI_API_KEY` (required)
- `OPENAI_MODEL` (optional)

Also keep a local `.env.example` describing these.

## Build notes

- Ensure API route handlers do not import client-only modules.
- Avoid shipping secrets to the browser.

