# Domain language and architecture decisions

Use British English in project documentation, issue titles, proposals, code and tests. Preserve official names and quoted wording. Write visitor-facing copy in plain German with informal Du.

## Shared vocabulary

Read the [glossary](../../GLOSSARY.md) and relevant records in `docs/adr/` before exploring the codebase. Until the first record exists, continue without that directory.

Use the glossary’s terms consistently. When a project-specific term is unclear, test its meaning against a concrete example and agree the distinction with the candidate. Update the glossary alongside the change. Keep definitions short and independent of implementation. Put routing rules, schemas and acceptance criteria in the relevant specification.

## Architecture decision records

Propose a record when all three conditions hold.

- Reversing the decision would require significant effort.
- A future engineer would struggle to infer the rationale.
- The alternatives involve a real trade-off.

Explain the options, consequences and recommendation. Obtain the candidate’s approval before implementing the decision. If a proposal conflicts with an accepted record, identify it and explain why it merits reconsideration.

Create `docs/adr/` with the first record. Use sequential names such as `0001-short-title.md`. Describe the context, decision and rationale, including the alternatives that mattered. When a decision changes, add a new record that links to and supersedes the earlier one. Retain the original for historical context.
