# Deliver an issue in Codex Cloud

The coordinator can run locally or in Codex Cloud to manage the [delivery queue](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/36).
Run implementation, checks and review in Codex Cloud only. Allow **four concurrent
implementation workers** at most, one isolated workspace per issue. Fresh reviewers
use separate workspaces outside that limit.

## Claim and dispatch

1. Check the tracker’s native dependencies. Choose an open, unassigned child with
   free paths. Normally wait for approved merges and closure, then use current
   `main`. The [stacked PR exception](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/36)
   supersedes that gate for dispatch only. Each outstanding prerequisite must
   meet every stage criterion at its exact current tip, pass available checks
   with recorded evidence and complete independent review with all findings
   resolved. Stop for any remaining blocker.

   - For one unmerged prerequisite, use its reviewed branch as the PR base.
   - For several, have the coordinator prepare a dedicated integration branch
     containing only those reviewed revisions and their history. Verify each
     parent is an ancestor of its tip and inspect the combined diff for extra
     changes. Use this branch as the PR base.
   - Record each prerequisite issue, branch, full SHA and evidence, plus the
     selected base branch and full SHA. Verify every tip against remote heads
     before branching and again before review.
2. Follow the [claim procedure](issue-tracker.md#wayfinding-operations). The
   coordinator assigns the issue before dispatch and checks the resulting
   assignee. A dispatched worker verifies the claim without claiming it again.
3. Select `Tobias-Belch/iu-internationale-hochschule` and `main` in a new Cloud
   task. Record the task, issue, unique branch, full base SHA and owned paths.
   Compare active task records and worktree lists to demonstrate isolation.
   Keep private workspace identifiers out of public evidence.
4. Read [AGENTS.md](../../AGENTS.md), its linked guidance, the issue and the
   relevant [decisions](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/25).
   Confirm exact paths and file count before editing. Coordinate any expansion
   first and split before ten files. Integration owners commit initial page output.

## Verify the checkout

Use the configured checkout. If absent, clone into a free directory and enter it.
The following example uses [issue 37](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/37).
Substitute the assigned issue, branch, base and path for other tasks.

```sh
git clone --branch main --single-branch https://github.com/Tobias-Belch/iu-internationale-hochschule.git
cd iu-internationale-hochschule
```

From the repository root, confirm the HTTPS owner and repository, a clean tree
and a free branch and worktree. Keep remote URLs with credentials private.

```sh
git remote get-url origin
git status --short --branch
git worktree list
git branch --list
git ls-remote --heads origin
base=main  # replace with the selected PR base for a stack
git fetch origin "refs/heads/$base"
base_sha=$(git rev-parse FETCH_HEAD)
echo "$base_sha"
gh issue view 37 --json number,title,assignees,body,comments
```

Compare the fetched SHA with the remote base and dispatch. If the base advanced, confirm
the updated base and scope with the coordinator. Stop on an unexpected checkout
or conflicting claim. Keep the primary checkout on main. If main is absent,
create it with `git switch -c main --track origin/main`. For an existing PR,
resume its verified branch and [worktree](git-commits.md#issue-worktrees).

```sh
branch=issue-37-cloud-delivery
wt=.worktrees/$branch
git worktree add --no-track -b "$branch" "$wt" "$base_sha"
git -C "$wt" rev-parse HEAD
git -C "$wt" status --short --branch
```

Expect the agreed full SHA and no changes. Report the branch and base immediately.

## Check access and publish

Probe live access separately from [offline reproduction](reproducibility.md).
Expect the public BWL page to return HTTP 200, npm to report the
[agreed Astro version](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/31#issuecomment-7820852753)
and Chromium to report a version.

```sh
curl -fsSL --max-time 20 -o /dev/null -w '%{http_code}\n' https://www.iu.de/bachelor/betriebswirtschaftslehre/
npm view astro@7.5.2 version --registry=https://registry.npmjs.org
chromium --version
```

Also verify rendering. For example, with Python Playwright and system Chromium
run this disposable smoke test. Record any missing tools. This leaves coverage
of the project’s pinned browser to the project suite.

```sh
python - <<'PY'
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/chromium", chromium_sandbox=True)
    page = browser.new_page()
    page.set_content("<h1>Cloud</h1>")
    assert page.locator("h1").inner_text() == "Cloud"
    browser.close()
PY
```

Run all available checks separately on the clean verified PR base and proposal.
Also check merged main separately when the base differs.
Use `npm run setup` then offline `npm run check` once supplied. Exclude unrelated
branches from every run. For documentation, render Markdown and verify links
and examples. Review the staged diff and make an [atomic commit](git-commits.md).

```sh
git -C "$wt" add -- docs/agents/cloud-delivery.md
git -C "$wt" diff --cached --check
git -C "$wt" diff --cached
git -C "$wt" commit -m "docs: explain isolated Cloud delivery and review" -m "Refs: #37"
git -C "$wt" diff --name-status "$base_sha"...HEAD
git -C "$wt" rev-parse HEAD
git ls-remote --heads origin
git -C "$wt" push -u origin "HEAD:refs/heads/$branch"
git ls-remote --heads origin
```

Compare both listings. Expect only the assigned branch to change and its tip
to equal HEAD. Investigate concurrent updates with the coordinator. Never
restore another worker’s branch. Check for an existing PR before creating one
with `gh pr create --base "$base" --head "$branch" --title "Document Cloud delivery" --body-file "$report"`,
where `report` points to the prepared Markdown outside the issue worktree.

## Hand off and review

Include `Refs: #37`, decisions, prerequisite records, base and head branches
and full SHAs, paths, interface changes,
commands, expected and actual results, gaps and dependent work in the PR.
Include a Markdown change report and local rendered preview steps for content.
Send the PR URL and this context to the coordinator for fresh independent review.

The reviewer reads the guidance and diff independently. In a separate Cloud
checkout, set `pr` to the PR number and `base` to the agreed branch. Run the
first block and stop unless both branch names and full SHAs match the hand-off,
GitHub, fetched commits and remote tips. Recheck all prerequisite records too.

```sh
gh api "repos/{owner}/{repo}/pulls/$pr" --jq '[.base.ref,.base.sha,.head.ref,.head.sha]'
git ls-remote --heads origin
git fetch origin "refs/heads/$base"
base_sha=$(git rev-parse FETCH_HEAD)
echo "$base_sha"
git fetch origin "refs/pull/$pr/head"
head_sha=$(git rev-parse FETCH_HEAD)
echo "$head_sha"
git merge-base --is-ancestor "$base_sha" "$head_sha"
```

Require a successful ancestry check before inspecting the child changes.

```sh
git worktree add --detach ".worktrees/review-$pr" "$head_sha"
git -C ".worktrees/review-$pr" diff "$base_sha"...HEAD
git -C ".worktrees/review-$pr" diff --check "$base_sha"...HEAD
```

Repeat the read-only probes and checks against the verified head and base.
Compare remote heads before and after. Post a PR comment even for a clean
review with role, round, full SHA, evidence and gaps. Follow the
[review rounds](review.md#review-rounds). The implementer corrects the same
PR and the same reviewer verifies updates for up to three rounds. Escalate
unresolved findings. Only the candidate can give final approval.

## Recover and finish

If a command fails, record the operation, sanitised error, missing access,
branch, last verified SHA and remaining checks. Try connected GitHub tools
for unavailable GitHub operations. Check remote state before retrying writes.
Preserve unpublished work and send the coordinator the PR text and evidence.
Never share credentials. Resume in Cloud after access is restored, verifying
the last published tip and ownership. Keep affected dependants blocked.

If any parent moves or merges, pause affected descendants. Verify the new
revisions, rebuild the integration base if needed and coordinate safe updates
to child branches and PR targets. Refresh the hand-off, rerun affected checks
and repeat independent review of changed work before resuming. Merge parents
first and move children to the remaining authorised base or main. Retain
parent and integration branches until all descendants have moved safely.

For example, if PR B targets PR A’s branch, even an approved B waits for A
to merge into main. Keep A’s branch while moving B to main. Verify B remains
open, its diff contains only B’s changes and no other descendant needs A.
If the diff includes A’s work, pause and coordinate a correction. Recheck B
and obtain fresh approval for changed work.

Follow the [candidate label workflow](issue-tracker.md#issue-review-and-delivery)
through merge. Keep the issue open until the coordinator confirms merge and
completes [branch checks](git-commits.md#after-a-pr-merges). Preserve uncertain
state and report retained work. Leave session logs alone unless explicitly requested.
