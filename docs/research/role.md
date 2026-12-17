# Funnel Engineering in production

All five proposals below are out of scope for the take-home challenge, including the presentation. They describe future work for a team that operates live programme pages. Keep them separate from both required and nice-to-have work for the submission.

The [challenge brief](../assets/IU-Programme-Page-Challenge.pdf) still requires traceable claims and a clear next step on every page.

## Evidence and limits

The [challenge notes](../3-challenge-focus-points.md) cover a working journey and a reviewable pipeline. The [role summary](../2-lead-product-engineer.md) adds responsibility for four engineers, staged website migration, AI-assisted development and priority decisions with Marketing and Go-to-Market. The [original vacancy](https://www.iu-careers.com/jobs/data-ai/lead-product-engineer-m-w-d-r026649/) was unavailable for independent verification.

[IU lists different study formats](https://www.iu.de/en/study-formats/) and [IU Group describes a multilingual portfolio](https://www.iu-group.com/who-we-are). These sources establish variety. They do not establish traffic, conversion targets, tooling or an internal scoring rubric.

## Production proposals outside the challenge scope

The ranking reflects the potential consequences of a failed production release.

| Rank | Decision | Proposed production steps |
| --- | --- | --- |
| 1 | Own the migration and rollback | Pilot one programme and format at its existing URL. Have an engineer rehearse switching back to the previous version if the next step breaks. The lead decides whether to expand after reviewing results with Marketing. |
| 2 | Keep claims accurate and pages available | Have AI draft changes from versioned sources. Require a content owner to approve fee and admissions changes. Reject unsupported changes and keep serving the last approved page during generation failures. Withdraw expired offers. |
| 3 | Protect search visibility and mobile performance | Compare old and new HTML, canonical URL, indexability and internal links before routing traffic. Compare mobile loading and interaction times against the existing page under matching conditions. Investigate regressions before expanding. |
| 4 | Verify analytics before experiments | Agree on the intended next step with Go-to-Market. Verify one consented completion produces one event across the handoff. Compare completion per eligible measured visit by format. Once tracking is stable, randomize the order of information against the default and monitor downstream application quality. |
| 5 | Budget for operation | Track generation, retries and reviewer minutes per approved update. Regenerate only affected pages when a source changes. Compare total cost with manual edits before expanding automation. |
