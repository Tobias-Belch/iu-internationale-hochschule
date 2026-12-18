# Refresh and review

Run setup first. Only the operator's explicit `npm run refresh` contacts
public pages. After installation, keep setup's results available and run
`npm run check`, generation, validation and preview offline as each becomes
available. No command starts an agent, submits a form or publishes content.

## Online preparation

1. Review the [source catalogue](../../data/sources/catalogue.json) and
   programme destination arrays first. Use only public IU URLs. Stage new
   targets on an isolated branch before checking them. See the
   [verification limits](destinations.md). Repeat live checks before submission.
2. Run `npm run refresh` from the repository root. Read the proposal path
   printed as JSON. Each run creates a fresh temporary directory. Preserve it
   securely before temporary storage expires. Inspect diagnostics.json and
   stderr on failure. Successful snapshots remain under data/sources/snapshots
   and destinations.json holds dated observations, including failed attempts.
   Match by stable ID and URL. Never treat missing or failed checks as approval.
3. Investigate missing evidence and changed markup. Propose missing catalogue
   entries and repeat refresh explicitly. A nonzero exit blocks acceptance.
   Keep the last reviewed submission intact and continue unaffected work.

## Offline hand-off

Copy the staged catalogue.json to data/sources/catalogue.json inside the
proposal. A person separately supplies the [versioned prompt](collection-prompt.md)
and sanitised snapshots to a collection agent. Check privacy before sharing.
Prepare programme records with their applicable destination observations,
asset catalogue and permitted local images in the [input layout](../architecture/interfaces.md).
Keep conflicts, omissions and reasons visible. Review quotations, meaning,
application selections, asset rights and personal data manually.

Compare a clean checkout of the approved base with the complete sanitised
proposal. For example, from a committed proposal branch with the base
checked out separately at ../approved, run

```sh
node scripts/review.ts --base ../approved --root . --revision "$(git rev-parse HEAD)" --pages bwl psychologie
```

List every affected programme. A missing base programme directory means
a first addition. Verify the base path and supplied proposal SHA yourself.
The report on stdout compares original records and includes offline content
validation. Resolve errors and malformed inputs before review. Explain
warnings and check retained observations against diagnostics. Never paste
unsanitised free text. Attach the Markdown, omitted facts and reasons,
live check results and [preview evidence](../architecture/fixtures.md) to
the PR. Update after every change, regenerate affected output and repeat
checks. Follow [independent review and candidate acceptance](review.md).
