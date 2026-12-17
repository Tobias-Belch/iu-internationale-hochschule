# 0001 Serve one static page per programme

## Context and decision

Reviewers need shareable entry links and offline access after setup. Serve the five complete balanced pages unchanged through a local static server. Use relative links and assets, ordinary page loads and stable section IDs. Check both the server root and a project subdirectory. Publication is outside the submission.

The [hosting decision](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/26#issuecomment-7818805146) rules out per-request rendering because it needs a different host. Separate static variants could personalise without scripts but would duplicate content and require distinct paths. We accept balanced reading without JavaScript and a bounded delay for personalised entries.

## First display and recovery

Follow the [entry decision](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/32#issuecomment-7821158554) and [student journey](../student-journey.md#required-personalisation-medium-effort).

1. Resolve the URL once in a small inline head script using local data. Leave neutral and script-free pages visible. Register recovery before hiding a page that needs personalisation.
2. The head script runs before the body is complete. At the end of the body, validate sections and templates, prepare order and content on a detached copy and replace the root once. Keep mandatory warnings outside replaceable slots. Bind interactions to the final content or a stable ancestor.
3. Schedule recovery for 500 ms from guard activation. A blocked main thread can delay the timer, so check elapsed time immediately before replacement too. On error or deadline, reveal the original balanced page as soon as execution allows and cancel all later personalisation for this entry.

Keep all offerings, warnings, evidence and onward links available in fallback. Honour fragments and keyboard focus in final document order. A final screenshot can miss a flash of incorrect content. [Test early frames](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/33#issuecomment-7821334121) on BWL and Psychologie under throttling, delayed parsing and forced errors.
