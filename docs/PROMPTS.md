# Prompts

The prompt strategy should:
- Produce consistent, structured output
- Separate categories (bugs, security, optimizations)
- Explain *why* something is an issue and how to fix it
- Generate an improved version of the code

## Output format

Prefer structured JSON output so the UI does not need to parse free-form text.

## Prompt inputs

- Code (verbatim)
- Language (JS/TS)
- Optional constraints/context (framework, runtime)
- Focus mode (balanced vs security-first)

## Prompt iteration checklist

- Are issues actionable and specific?
- Are severities consistent?
- Are improvements safe and minimal?
- Does the improved code preserve behavior?
- Does output always match the schema?

## Safety notes

- Never encourage exfiltrating secrets.
- If user pasted secrets, advise removing them.

