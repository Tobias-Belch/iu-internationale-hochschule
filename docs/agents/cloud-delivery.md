# Deliver an issue in Codex Cloud

The local coordinator manages the [delivery queue](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/36).
Run implementation, checks and review in Codex Cloud only. Allow **four concurrent
implementation workers** at most, one isolated workspace per issue. Fresh reviewers
use separate workspaces outside that limit.

## Claim and dispatch

1. Check the tracker’s native dependencies. Choose an open, unassigned child with
   no open blockers. Confirm prerequisite PRs have merged, their issues are closed
   and no active assignment owns the same paths.
2. Follow the [claim procedure](issue-tracker.md#wayfinding-operations). The
   coordinator assigns the issue before dispatch and checks the resulting
   assignee. A dispatched worker verifies the claim without claiming it again.
3. Select `Tobias-Belch/iu-internationale-hochschule` and `main` in a new Cloud
   task. Record the task, issue, unique branch, full main SHA and owned paths.
   Compare active task records and worktree lists to demonstrate isolation.
   Keep private workspace identifiers out of public evidence.
4. Read [AGENTS.md](../../AGENTS.md), its linked guidance, the issue and the
   relevant [decisions](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/25).
   Confirm exact paths and file count before editing. Coordinate any expansion
   first and split before ten files. Integration owners commit initial page output.

## Verify the checkout

Use the configured checkout. If absent, clone into a free directory and enter it.
The following example uses [issue 37](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/37).
Substitute the assigned issue, branch and path for other tasks.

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
git fetch origin main
git rev-parse origin/main
gh issue view 37 --json number,title,assignees,body,comments
```

Compare the fetched SHA with remote main and dispatch. If main advanced, confirm
the updated base and scope with the coordinator. Stop on an unexpected checkout
or conflicting claim. Keep the primary checkout on main. If main is absent,
create it with `git switch -c main --track origin/main`. For an existing PR,
resume its verified branch and [worktree](git-commits.md#issue-worktrees).

```sh
branch=issue-37-cloud-delivery
wt=.worktrees/$branch
git worktree add --no-track -b "$branch" "$wt" origin/main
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

Run all available checks separately on clean merged main and the proposal.
Use `npm run setup` then offline `npm run check` once supplied. Keep other open
branches out of both runs. For documentation, render Markdown and verify links
and examples. Review the staged diff and make an [atomic commit](git-commits.md).

```sh
git -C "$wt" add -- docs/agents/cloud-delivery.md
git -C "$wt" diff --cached --check
git -C "$wt" diff --cached
git -C "$wt" commit -m "docs: explain isolated Cloud delivery and review" -m "Refs: #37"
git -C "$wt" diff --name-status origin/main...HEAD
git -C "$wt" rev-parse HEAD
git ls-remote --heads origin
git -C "$wt" push -u origin "HEAD:refs/heads/$branch"
git ls-remote --heads origin
```

Compare both listings. Expect only the assigned branch to change and its tip
to equal HEAD. Investigate concurrent updates with the coordinator. Never
restore another worker’s branch. Check for an existing PR before creating one
with `gh pr create --base main --head "$branch" --title "Document Cloud delivery" --body-file "$report"`,
where `report` points to the prepared Markdown outside the issue worktree.

## Hand off and review

Include `Refs: #37`, decisions, base and head SHAs, paths, interface changes,
commands, expected and actual results, gaps and dependent work in the PR.
Include a Markdown change report and local rendered preview steps for content.
Send the PR URL and this context to the coordinator for fresh independent review.

The reviewer reads the guidance and diff independently. In a separate Cloud
checkout, set `pr` to the PR number and compare the reported head, fetched
commit and hand-off SHA before testing.

```sh
gh pr view "$pr" --json baseRefName,headRefName,headRefOid
git fetch origin main
git fetch origin "refs/pull/$pr/head"
git rev-parse FETCH_HEAD
git worktree add --detach ".worktrees/review-$pr" FETCH_HEAD
git -C ".worktrees/review-$pr" diff --check origin/main...HEAD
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

Keep the issue open through candidate approval, passing checks and confirmed
merge. Follow [delivery](issue-tracker.md#issue-review-and-delivery) and
[post-merge checks](git-commits.md#after-a-pr-merges) within the assignment’s
authority. Remove only verified, clean, unused local issue worktrees and
branches in Cloud. Preserve remote branches and uncertain state. Record
retained work, the merge link and evidence before closure and release of
dependants. Leave session logs alone unless explicitly requested.
