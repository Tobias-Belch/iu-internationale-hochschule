# Programme Page Challenge requirements

These requirements separate [IU’s brief](assets/IU-Programme-Page-Challenge.pdf) from our choices. Keep required outcomes when time is short. Cut nice-to-have items first. Effort estimates compare work within this challenge. Set the time budget after design review.

## Required by IU

| Outcome | Acceptance evidence | Effort |
| --- | --- | --- |
| A reviewer can reproduce the pages. | Use the short README to locate prerequisites and script commands. Compare the generated output with the five submitted pages. Each includes text and images. | High |
| Prospects can trust the content. | Trace every factual claim in every variant to public evidence through the source links described below. Use the public iu.de programme pages as the source. Use no real personal data. | High |
| Prospects understand what to do next. | Review each page for plain German, informal Du and one clear next step. Show entry paths and onward destinations in one diagram. | Medium |
| Personalisation helps visitors decide. | Show different experiences on at least one programme. Explain why each change helps and how it avoids pressure or misleading claims. | Medium |
| Reviewers can follow the work. | Submit agent transcripts or a session log. Report approximate time spent. | Low |
| Reviewers can discuss the decisions. | In about 30 minutes, present the audience, success criteria, pipeline architecture and reasoning, journey, personalisation, tool and agent roles, how outputs were reviewed, omissions and next steps. Leave the rest of the hour for discussion. | Medium |

## Required by our review process

These requirements define how we demonstrate reproducibility and traceability.

| Outcome | Acceptance evidence | Effort |
| --- | --- | --- |
| Reviewers can reproduce the submission with scripts. | From a clean checkout with the documented prerequisites, run the supplied scripts for setup, generation and validation. They must produce and validate all five pages without manual data preparation, file edits or intermediate steps. Report failures with an actionable message and a nonzero exit code. | Medium |
| Make regeneration predictable. | Follow the [reproducibility rules](agents/reproducibility.md). After setup, regenerate all five pages from saved public inputs without live services or credentials. Compare against committed outputs and validate. Follow the [generation contract](adr/0002-generation.md) and run the same offline `npm run check` locally and in CI. | High |
| Every factual reference has a source link. | Match each link to saved evidence offline and check the public source during live verification. Apply the rules below to every artefact, including each personalised variant. A source list without a mapping to individual claims is insufficient. | Medium |

### Source refresh and review

Follow the [evidence workflow](adr/0003-evidence.md). Run `npm run refresh` explicitly for sanitised snapshots and live destination checks. Run the collection agent separately on saved snapshots, validate proposals and review their meaning, conflicts and asset rights in a PR with a Markdown change report and local preview. Repeat live verification before submission. Offline checks use dated results without automatic expiry and cannot establish current availability.

Use the most specific available URL, including a section anchor when available.

- In documents, README files and session logs, link each factual reference inline. Use Markdown links in Markdown files.
- In code and tests, put the source URL in a comment beside the fact. In structured data and fixtures, store the URL with the value or map the field to a linked source record.
- In generated pages, link each claim directly or use a reference marker that leads to a linked source entry. Preserve the mapping when the visitor changes preferences.
- In diagrams, slides, screenshots, images and other exports, link factual labels or captions to their sources. If the format cannot carry links, include visible URLs or stable markers that match a linked source list delivered with the artefact.

## Required by our design decisions

Follow the [student journey and evaluation plan](student-journey.md) for section links, editable defaults, related programmes and the single conversion rate.

| Outcome | Acceptance evidence | Effort |
| --- | --- | --- |
| Support study choices without multiplying pages. | Generate one page each for Soziale Arbeit, Psychologie, Betriebswirtschaftslehre, Gesundheitsmanagement and Wirtschaftspsychologie. Model multiple formats per programme. Show at least one supported format on each page. Compare Fernstudium and Duales Studium directly on BWL. Make partial coverage explicit. [Check this minimum independently](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/33#issuecomment-7821334121) of the available records. | Medium |
| Match the visitor’s intent without assuming readiness to apply. | Support balanced, conversion and exploration on all five pages. Run the [BWL walkthrough](student-journey.md#required-bwl-walkthrough-medium-effort) and verify that format changes benefits and defaults independently of intent. | High |
| Keep the first display stable. | Follow [static personalisation](adr/0001-static-personalisation.md). Test the 500 ms deadline, stable balanced recovery and final reading and focus order. | High |
| Protect visitors during the [brochure simulation](student-journey.md#local-brochure-simulation). | Exercise fictional details, loading and success. Verify that no field values leave the form or persist, including on script failure. | Medium |
| Evaluate the journey consistently. | Explain how [one conversion rate](student-journey.md#required-evaluation-plan-low-effort) counts a session once even when visitors change programmes. | Low |
| Give enough information to judge fit. | Each page names the programme and degree, gives an overview and curriculum summary, shows format, duration, cost structure and essential admission conditions, and explains career prospects and relevant limits. Preserve the Psychologie qualification warning. Avoid unverified campus promises. See [programme evidence](research/journey.md). | Medium |
| Keep all pages recognisably aligned with IU. | Review all five outputs together. Use shared typography, colours, spacing and interaction patterns with an established accessible component library or equivalent. | Medium |
| Fit phones, tablets and desktops. | Review mobile-first layouts at all three sizes. At 320 CSS pixels ordinary content fits without sideways scrolling. Images resize, controls work by touch and text is legible at default zoom. | Medium |
| Target WCAG 2.2 AA from the first generation. | Inspect semantic HTML, heading order, image alternatives and contrast. Test keyboard operation, visible focus, text resizing and screen reader access, including preference changes. Record results. These [manual checks](research/design.md) alone cannot establish conformance. | Medium |
| Keep layouts usable as data changes. | Try short and long titles, varying text lengths, one and two formats, different image shapes, missing optional sections and personalised states. No page needs a manual fix or programme-specific CSS. | Medium |
| Keep the work reviewable. | Record time, delegation, reviews and corrections from preparation onward. Remove secrets and personal data before sharing. [Show one agent contribution and how the candidate assessed it](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/25) in the sanitised log. | Low |

## Required quality checks for every page and variant

These [review decisions](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/6) apply from the first generation. Continue processing unaffected pages. The submission passes only when all five pages and their variants pass validation and manual review. For each failure, report the page, variant, affected field or element and reason.

| Outcome | Acceptance evidence | Effort |
| --- | --- | --- |
| Prevent unsupported claims. | Retain the source location, excerpt or equivalent evidence and retrieval date for each claim. Trace one claim live during verification. Report conflicts. Omit unsupported optional details and log why. Block the affected page if essential evidence is missing or contradictory. | Medium |
| Catch incomplete output automatically. | Run the validation script on each variant. Require the content listed under design decisions, a source link for every claim, working links and image references, and exactly one primary next step. Test for horizontal overflow at phone (including 320 CSS pixels), tablet and desktop widths. | Medium |
| Avoid misleading images. | Record origin, rights and attribution for each original or licensed image. Review relevance, responsive sizing and text alternatives. Reject images that imply an unverified campus or facility. | Low |
| Catch accessibility failures before and after rendering. | Run the lint and browser checks below in the validation script. Report each failed rule and return a nonzero exit code for errors. | High |
| Catch problems that automation misses. | Review each variant for accuracy, natural German with informal Du, visual consistency and one clear next step. Record the [manual accessibility checks](research/design.md) listed above for each distinct interaction pattern, including preference changes. | Medium |

### Required validation coverage

Follow the [validation decision](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/33#issuecomment-7821334121). For each programme, test each hierarchy with no preference and with each supported format at 320, 390, 768 and 1280 CSS pixels in Chromium. Test every available fragment and script-free access on each programme. Record early frames on BWL and Psychologie under normal and throttled conditions, including forced errors and late completion.

Use isolated failures to check diagnostics, output and exit status. Distinguish errors, warnings, items needing human review and blocked checks. Record manual editorial checks for each variant and accessibility checks per interaction pattern, including the mobile and desktop BWL walkthrough. Include reviewer, revision, expectations, observations and outstanding findings in each PR checklist.

### Required accessibility validation

1. Lint the source. Use native elements such as `<button>`, `<nav>`, `<main>` and `<label>` when they provide the required behaviour. Enforce `no-static-element-interactions` and `click-events-have-key-events` or equivalent rules. Adding a key handler to a clickable `<div>` or `<span>` does not replace a native button. Reject unapproved wrappers that replace available native semantics. Document why each custom interaction needs more than native controls provide.
2. Validate the generated HTML. Treat missing `alt` attributes on images, form controls without accessible names, invalid ARIA roles or properties and a missing or empty `lang` on `<html>` as errors. Allow `alt=""` for decorative images. Require valid nesting, exactly one main landmark and no skipped heading levels when entering a subsection.
3. Run [axe-core](https://github.com/dequelabs/axe-core) on the rendered page at initial load and after each supported state change, such as changing a brochure default or reaching simulated success. Fail validation on detected WCAG 2.2 A or AA violations, including contrast failures. Record the state and affected element. Resolve inconclusive results through manual review.

## Nice-to-have

| Source | Extension and acceptance evidence | Effort |
| --- | --- | --- |
| Study format decision | Cover every verified combination. The [journey research](research/journey.md) found nine across five programmes, including only Fernstudium for Psychologie. Recheck before publication. | Medium |
| Content decision | Add sourced curriculum detail, financing guidance, FAQs or testimonials where useful. Apply the same evidence and privacy rules to each. | Medium |
| Design decision | Compare against IU for exact visual fidelity or add custom illustrations, decoration and motion. Preserve accessible interaction. | Medium |
| Quality decision | Extend the required fragment and focus tests with automated keyboard navigation and screen reader integration tests for the interaction patterns reviewed manually. Compare screenshots across variants and viewport sizes to detect visual regressions. Document a wider audit separately. | High |
| Proposed pipeline options | Demonstrate scheduled refresh, selective regeneration or detection of changed source structures with controlled input changes. | High |
| Proposed evidence options | Add a dedicated reviewer interface for browsing the required source links. | Medium |
| Proposed AI options | Evaluate additional AI extraction, transformation or image generation only if the resulting outputs remain traceable and reproducible. | High |

The [five production proposals](research/role.md) are outside both the submission and presentation. The design prototype is a preparation activity. It adds no IU deliverable.

## Questions for IU

1. We plan one page per programme with both study formats compared on at least one page. Do you expect every available format on every page?
2. Do you provide approved images or brand assets that candidates can redistribute in a public repository?
3. Is separating detailed pricing and admission information from the programme overview a deliberate funnel decision? What evidence informs it?
4. Which application links preserve programme and format, and how could IU confirm an application start for a future pilot?

Until IU clarifies, use the minimum format coverage above and original or appropriately licensed assets. Keep technology, layout and validation choices with the candidate.
