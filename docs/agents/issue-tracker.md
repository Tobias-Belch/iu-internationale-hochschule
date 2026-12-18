# GitHub issue tracker

Track issues and specs in GitHub Issues for `Tobias-Belch/iu-internationale-hochschule`. Use the GitHub CLI (`gh`) from this repository.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. For a multiline body, save the text to a file and pass it with `--body-file`.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Make an issue a sub-issue of a parent**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>` afterwards (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (database id, as in **Blocking** below). Without sub-issues, put `Part of #<parent>` at the top of the child body.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh issue create --blocked-by <n>,<n> ...` or `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). Older `gh`: `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Count open blockers**: `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by` (open blockers only; 0 means startable). `gh issue view <n> --json blockedBy` also lists closed blockers, so filter it: `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: post the explanation with `gh issue comment <number> --body "..."`, then `gh issue close <number>`. On an already-closed issue, `gh issue close --comment` drops the comment and still exits 0.

Infer the repo from `git remote -v`; `gh` does this automatically when run inside a clone.

File issues only into the user's own repo. Never file into `mattpocock/skills` (the repo these skills come from) unless the user owns it. In a fork, `gh` can default to the upstream parent, so before the first `gh issue create` of a session, check the target with `gh repo view --json nameWithOwner` and confirm it with the user if it is not their repo.

## Planning implementation issues

Plan each implementation issue to produce one pull request (PR) with fewer than 10 changed files, including tests and documentation. If the work needs 10 or more changed files, split it into smaller issues before implementation. If the work grows during implementation, revise the issue scope before requesting review.

Plan the issues so that most PRs can be developed, reviewed and tested in parallel. Agree on any shared interfaces before work starts so each part can be implemented and tested on its own. Where practical, use a final integration issue to connect the parts once their PRs merge. Link the component issues as blockers of the integration issue and test the combined behaviour there.

Write the acceptance criteria and test plan in the issue so a reviewer can test the result with the PR and its base branch. Aim to test each issue without changes from other open PRs. If an issue still needs changes from another implementation before work can start, record the prerequisite as a blocking issue and plan to test after its changes merge into the base branch.

Use the normal entry point and test through to the expected result as far as practical. If a full end-to-end test is impractical, record what prevents it, how to test the part that can run and what remains untested.

## Issue review and delivery

Publish each issue result in a GitHub pull request for candidate review. Push the issue branch and link the issue with `Refs: #<number>`. Keep the issue open during review.

The implementer checks the PR regularly from publication through confirmed merge. Read labels, reviews, inline threads and discussion against the live head and base. Agree recurring checks with the local or Cloud coordinator and hand off monitoring explicitly during absences. For example, inspect the PR with `gh pr view 42 --json headRefOid,baseRefName,labels,reviews,comments` and inline comments with `gh api --paginate 'repos/{owner}/{repo}/pulls/42/comments'`.

1. After passing checks and [independent review](review.md#review-rounds), the implementer posts the verified SHA, evidence and limitations and adds `ready-for-review` to the PR. Only the candidate sets `approved` or `changes-requested`. Clear readiness when a decision arrives or work resumes.
2. On `changes-requested`, pause merge. Handle each request like an agent finding. Implement it on the same branch or explain rejection with evidence in the PR discussion. Ask the candidate about unclear feedback. Rerun affected checks and have the same reviewer verify corrections and disputed points within the review limit. Escalate unresolved blockers. Once verified, post results and check for newer feedback before replacing `changes-requested` with `ready-for-review`. Await a new candidate decision.
3. Only candidate `approved` for the current revision permits merge. Stop for conflicting labels, stale approval or outstanding requests and seek clarification or renewed approval. The coordinator rechecks the decision, passing checks, independent review, head and base immediately before merging into main. Follow [stack order](cloud-delivery.md#recover-and-finish) even for an approved child. Confirm the merge on GitHub.
4. Complete [post-merge checks and branch cleanup](git-commits.md#after-a-pr-merges). The coordinator records the outcome, evidence, retained work and merged PR link, then closes the issue using the issue and map conventions below.

Only bypass the PR when the candidate explicitly authorises a direct push for that change. Keep the checks and candidate approval. Verify the pushed commit and link it in place of the merged PR when closing the issue.

## Pull requests as a triage surface

PRs as a request surface: no.

If this repo starts treating external pull requests as feature requests, set the flag to `yes`. The `triage` skill reads this flag.

When set to `yes`, PRs run through the same labels and states as issues, using the `gh pr` equivalents:

- **Read a PR**: `gh pr view <number>`, then `gh pr view <number> --comments` (off a TTY, `--comments` prints only the comments, not the body), and `gh pr diff <number>` for the diff.
- **List external PRs for triage**: `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Comment / label / close**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

GitHub shares one number space across issues and PRs, so a bare `#42` may be either: resolve with `gh pr view 42` and fall back to `gh issue view 42`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Read it as in **Read an issue** above.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (see **Make an issue a sub-issue of a parent**). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: see **Blocking** under Conventions.
- **Frontier query**: list the map's open sub-issues with no assignee and no open blocker, in map order; the first wins. `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Without sub-issues, read the children from the map's task list instead, and drop any with an assignee or an open issue in its `Blocked by` line.
- **Claim**: `gh issue edit <n> --add-assignee @me`, the session's first write.
- **Resolve**: `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then add a context pointer (gist + link) under the map's `## Decisions so far` heading.
