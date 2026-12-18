# Git commits

## Scope

Commit each complete logical change locally without asking. One issue or agent session can produce several commits. Keep each commit easy to review and revert independently. Leave the repository in a working state after each commit.

Include tests and documentation that the change requires. Commit preparatory refactoring, unrelated cleanup, formatting, and independent dependency updates separately. Avoid temporary commits and work-in-progress commits.

## Messages

Use Conventional Commits. Only the type and summary are required.

```text
<type>(<scope>): <summary>

<optional body>

Refs: #<issue>
```

| Type | Use |
| --- | --- |
| `feat` | New functionality |
| `fix` | Bug fixes |
| `refactor` | Restructuring that preserves behavior |
| `docs` | Documentation |
| `test` | Tests only |
| `build` | Dependencies and build tools |
| `ci` | Continuous integration |
| `chore` | Repository maintenance |
| `perf` | Performance improvements |

If you include a scope, use a consistent name for the affected domain or component. Use established glossary terms in scopes and summaries where applicable. See `docs/agents/domain.md`. Start the summary with a lowercase imperative verb. Keep the entire subject line within 72 characters and omit the final period.

Use the body to explain motivation, constraints, or trade-offs when useful. Omit agent names, session details, and the sequence of implementation steps. If the change belongs to a GitHub issue, include its number in the footer. Several commits can reference the same issue. A commit does not imply that the issue is complete. Follow `docs/agents/issue-tracker.md` for issue management.

```text
fix(courses): prevent duplicate enrollment

Concurrent requests can enroll a student twice in the same course.
Enforce uniqueness in the database so all entry points share the rule.

Refs: #42
```

## Issue worktrees

Keep the primary checkout on `main`. From the repository root, create each issue worktree under the ignored `.worktrees/` directory. For example, after fetching `origin/main`, use `git worktree add --no-track -b issue-42 .worktrees/issue-42 origin/main`. Reuse the existing worktree and branch when updating a PR. Check `git worktree list` first.

The implementation and review agents may write files, run checks, commit and push ordinary updates to the issue branch without waiting for candidate approval between rounds. Coordinate writes so the reviewer checks a known commit and the implementer owns corrections. Keep the candidate’s final acceptance and merge decision separate.

Run Git from the repository root with the worktree and destination branch named explicitly. For example, after inspecting the changes, use the following commands for issue 42.

```sh
git -C .worktrees/issue-42 add -- docs/student-journey.md
git -C .worktrees/issue-42 diff --cached
git -C .worktrees/issue-42 commit -m "docs: clarify the student journey" -m "Refs: #42"
git -C .worktrees/issue-42 push -u origin issue-42
```

## After a PR merges

The implementation agent has standing permission to remove the merged PR’s local worktree and delete its local issue branch without asking the candidate again. This applies whether the candidate or the agent merged the PR. Leave the primary checkout intact.

1. From the primary checkout, confirm GitHub reports the PR as merged. Match its repository, head branch and head commit to the local issue branch. Fetch the base branch and verify that it contains the PR’s merge commit. Check for another open PR using the same branch.
2. Use `git worktree list --porcelain` to identify the matching worktree under `.worktrees/`. Check for staged, unstaged, untracked and ignored files with `git -C .worktrees/issue-42 status --porcelain --untracked-files=all --ignored`. Preserve the worktree and branch if there is local work, a lock, another active user or PR, a mismatched tip or any uncertainty.
3. Remove only the verified worktree, then delete only the matching local branch. For example, run `git worktree remove .worktrees/issue-42` followed by `git branch -d -- issue-42`. If the worktree is already gone, check the branch independently. Treat an absent branch as already cleaned up.
4. Verify the result with `git worktree list` and `git branch --list`. Report anything retained and why. If Git refuses removal or deletion, preserve the remaining state. Never force cleanup.

After candidate approval and confirmed merge into main, the coordinator deletes only the merged PR’s remote issue branch. Verify the repository, merge commit on main and unchanged remote tip against the merged head SHA. Check open PR heads and bases, the delivery queue and [stacked descendants](cloud-delivery.md#recover-and-finish) first. Wait until all dependants have moved safely. If already absent, record that outcome. Otherwise use deletion guarded by the expected SHA, verify absence and report any failure or uncertainty without forcing cleanup. This permission excludes shared integration branches.

## Workflow

1. Inspect the working tree and staged changes before you start.
2. Run the relevant tests and quality checks for each logical change. Resolve failures caused by your changes before you commit. Report pre-existing failures separately. Do not fix unrelated failures without authorization. Keep Git hooks enabled.
3. Stage only your changes for that commit. Preserve unrelated edits, including edits in the same file. If unrelated changes are already staged, keep them staged and exclude them from your commit.
4. Review the exact diff that the commit will contain.
5. Commit locally before you start the next logical change.
6. Report the commit hashes and subjects in your final response.

You can create local feature branches without asking. The [issue review workflow](issue-tracker.md#issue-review-and-delivery) authorizes normal pushes to the issue branch for a PR and its review updates. Get explicit authorization before any other push, force-push, commit amendment, rebase or other history rewrite.
