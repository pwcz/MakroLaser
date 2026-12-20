---
description: Implement a spec or its changes (e.g. /implement-spec 002-portfolio-valuation)
argument-hint: NNN-name
---

You are working on the spec in `specs/$ARGUMENTS/`.

1. **Figure out what needs doing.**
   - If there is no `plan.md`: this is a new spec, read the whole `spec.md`.
   - If `plan.md` exists: run `git log --oneline -5 -- specs/$ARGUMENTS/spec.md`
     and `git diff <last plan commit>..HEAD -- specs/$ARGUMENTS/spec.md`.
     You only care about spec changes since the plan was last updated.
   - Summarize in 3–6 bullet points what changed or what needs to be done.

2. **List ambiguities and conflicts** with the spec, the existing code and other specs.
   If any of them blocks the work, stop and ask.

3. **Update `plan.md` and `tasks.md`.** Append new tasks at the end, referencing R/AC IDs.
   Don't rewrite completed tasks.

4. **Show me the plan and wait for my approval.** Don't write code before approval.

5. After approval, for each task in order:
   - write test(s) for the related ACs → confirm they fail,
   - implement,
   - `make check`,
   - check off the task in `tasks.md`,
   - commit: `feat(NNN): T<n> <description>`.

6. **If you had to deviate from the spec**, propose a diff to `spec.md` and explain why.

7. Finally, add an entry to `PROGRESS.md`.
