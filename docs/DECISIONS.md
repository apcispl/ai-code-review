# Decisions (Mini ADRs)

Use this file to record lightweight decisions that shape the project.

## Template

- Date: YYYY-MM-DD
- Decision:
- Context:
- Options considered:
- Outcome:
- Consequences:

## Decisions

- Date: 2026-05-09
- Decision: Use App Router + `src/` modular layout with a `review` feature slice.
- Context: Need beginner-friendly, extendable structure.
- Options considered: routes-only vs feature modules.
- Outcome: Feature module under `src/features/review` + reusable UI under `src/components`.
- Consequences: Slightly more folders, but clearer ownership and growth path.

