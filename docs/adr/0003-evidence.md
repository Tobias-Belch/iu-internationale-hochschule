# 0003 Separate live collection from reviewed evidence

## Context and decision

Live sources change and an agent can repeat a quotation while misunderstanding its scope. Rebuilding directly from either would make editorial decisions hard to reproduce. Keep dated, sanitised evidence and [generate offline](0002-generation.md) from reviewed records. This costs storage and requires a fresh live check to establish current availability.

## From sources to approval

1. Under the [command contract](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/31#issuecomment-7820852753), `npm run refresh` prepares snapshots from the public IU catalogue and runs live destination checks. The [collection step](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/27#issuecomment-7819134759) stops at sanitised snapshots with URLs and retrieval dates. Stage proposals separately, report failures by source and reason, exit nonzero on failure and preserve the last approved submission.
2. Run the collection agent separately with a versioned prompt against saved snapshots only. Propose scoped facts, values, qualifiers and supporting passages. Capture missing sources before use. Validate schemas, required fields, references and quoted passages deterministically. A person assesses meaning, omissions and conflicts. [Global navigation cannot establish a Psychologie offering](../research/journey.md).
3. Link each factual statement to claims and each claim to evidence with a specific URL, location, excerpt, retrieval date and snapshot reference. Keep markers with personalised benefits and warnings. Block a page for missing or contradictory essential evidence. Retain conflicting observations, omit disputed optional details with reasons and reassess disappearing facts. Review asset rights separately and replace any required image that lacks permission.
4. Use the [content PR workflow](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/28#issuecomment-7819214682) instead of a separate approval flag or application. Commit sanitised snapshots, proposed records, assets and regenerated pages together as applicable. Compare old and new values by programme, offering and field in the PR description. Include conflicts, omissions, evidence, validation and local preview instructions for affected variants. Update after corrections. The reviewed merge to main records approval after [independent review and candidate acceptance](../agents/review.md).

## Destination checks

Follow the [verification decision](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/29#issuecomment-7819280487) during refresh and again before submission. Check public sources and external application, brochure and advice links. Record purpose, original URL, status, redirects, final URL, fragment presence, expected offering where relevant, date, result and evidence. Inspect application links in a browser to confirm programme and format survive redirects. Never submit forms or collect personal data.

Commit reviewed results without automatic expiry. Offline validation resolves local pages, assets, fragments and related entry contexts and matches external links to dated records for their stated purpose. Reject any direct application action without verification for that exact offering. Use the [labelled journey fallback](../student-journey.md#required-hierarchies-high-effort).
