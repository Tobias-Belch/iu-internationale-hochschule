## Agent skills

### Issue tracker

Track issues and specs in GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the five default labels for issue triage. See `docs/agents/triage-labels.md`.

### Domain docs

This project uses a single domain glossary and one directory for architecture decisions. See `docs/agents/domain.md`.

### Git commits

Make atomic local commits with Conventional Commit messages. See `docs/agents/git-commits.md`.

### Issue review and delivery

Publish every issue result in a GitHub pull request for owner review. Push the issue branch and link the issue with `Refs: #<number>`. Keep the issue open during review.

Read the owner's GitHub review, inline comments and PR discussion. Implement requested changes, run the relevant checks and push updates to the same PR. If feedback is unclear, ask the owner before merging.

After the owner approves the result, resolve any outstanding requests and make sure that required checks pass. Merge the PR, confirm the merge and close the issue with a summary and a link to the merged PR. Follow `docs/agents/issue-tracker.md` for issue and map updates.
