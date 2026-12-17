# Independent review and acceptance

The implementation agent owns the change, checks, corrections and supporting documentation. The candidate decides whether to accept the result. Every pull request, including a documentation change, receives independent agent review before candidate review.

## Review rounds

1. After self-review and relevant checks, open the PR. Start a separate reviewer with fresh context. Give it the issue, PR, agreed decisions and acceptance evidence. The reviewer reads the diff and relevant project guidance independently.
2. The reviewer checks the current revision against the issue and [requirements](../requirements.md). Test claims against evidence, examine likely regressions and run relevant checks. For documentation, check examples, links and consistency with existing decisions.
3. The reviewer posts findings directly on GitHub. Use inline comments for specific lines and regular PR comments for broader points. Identify the reviewer role, round and reviewed commit so the candidate can distinguish agent comments even under a shared account. Give the location, impact, supporting evidence and suggested correction. If there are no findings, leave a brief comment recording what was checked.
4. The original implementation agent considers each finding. Correct accepted findings, rerun affected checks and push to the same PR. Explain disputed findings with evidence in the discussion. Report any deferred work.
5. The same reviewer verifies the corrections and reassesses disputed points. Record the outcome on the PR. End early when no findings remain. Run at most three rounds of review, correction and verification per PR. At the limit, report anything unresolved to the candidate.

Use only these two finding categories.

| Category | Meaning |
| --- | --- |
| Blocking | The change fails an acceptance criterion, creates a material risk or lacks evidence needed for acceptance. Resolve before approval or escalate to the candidate for a decision. |
| Non-blocking | The change meets the requirement, but a refinement would improve it. Explain any deferral. |

Escalate persistent disagreements with the evidence from both sides. A review limit never clears a blocking finding. If independent review cannot run, report that gap to the candidate. Self-review alone cannot satisfy it.

## Definition of done

Before asking the candidate to accept the work, verify the following.

- For an implementation PR, make sure that the file count and test evidence follow the [planning convention](issue-tracker.md#planning-implementation-issues).
- The change satisfies the issue’s acceptance criteria. Relevant automated and manual checks pass, with evidence available to the candidate.
- The implementation, tests, documentation and glossary agree. Required architecture decisions have candidate approval and a record.
- Changes are committed. For a PR, publish the changes and complete independent review. An [explicitly authorised direct push](issue-tracker.md#issue-review-and-delivery) skips PR publication and its review rounds. Record the checks and any limitations on the issue instead.
- In either case, disclose remaining findings, limitations and any checks that could not run. Flag unmet criteria for a decision before acceptance.

Follow the [delivery workflow](issue-tracker.md#issue-review-and-delivery) for candidate feedback, approval, merge and issue closure. A session log export is a separate task.
