---
description: Help me write a new spec (e.g. /new-spec CSV import from mBank)
argument-hint: short feature description
---

I want to add a feature: $ARGUMENTS

1. Read `docs/PRODUCT.md`, `docs/ARCHITECTURE.md` and the list of existing `specs/`.
2. Ask me 3–7 questions needed to make the spec unambiguous
   (scope, edge cases, error behavior). **Don't write the spec yet.**
3. After my answers, create `specs/<next number>-<short-name>/spec.md`
   following the template in `specs/001-portfolios-and-transactions/spec.md`:
   Goal, Scope (in / out), Requirements (R1…), Acceptance criteria (AC1… with concrete
   numbers), Open questions.
4. Acceptance criteria must be testable, with concrete inputs and expected results.
5. Don't create plan.md or tasks.md. `/implement-spec` does that after I approve the spec.
