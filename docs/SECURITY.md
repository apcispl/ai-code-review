# Security & Safety

This is a developer tool; treat inputs as potentially sensitive.

## User-facing guardrails

- Display a warning: **Do not paste secrets** (API keys, passwords, tokens).
- Add disclaimers: AI suggestions may be incorrect.

## Basic abuse/DoS protections (V1)

- Enforce a max input size (characters).
- Add a request timeout.

## Data handling

- Do not store code by default.
- Do not log raw pasted code in production.

## API key safety

- Only keep `OPENAI_API_KEY` on the server.
- Do not call OpenAI directly from the client.

