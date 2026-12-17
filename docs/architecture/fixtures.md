# Isolated fixtures and previews

Use these examples to test the [interfaces](interfaces.md) before any submitted HTML exists. Expected behaviour comes from the [student journey](../student-journey.md) and [entry rules](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/32#issuecomment-7821158554). All example evidence, verification results and personal details are fictional. Never use fixtures to fill gaps in reviewed inputs.

## Entry points

| Producer → consumers | Contract |
| --- | --- |
| #44 → #48, #50–56, #60 | `tests/fixtures/index.ts` exports `makeBundle(slug: 'bwl' \| 'psychologie'): Bundle` and `writeFixtures(inputRoot: string): Promise<Bundle[]>`. Write both bundles in the [reviewed tree shape](interfaces.md#reviewed-input), including shared catalogues, snapshots and local images, in an empty temporary directory. Return fresh, independent data on every call |
| #44 → component and resolver tests | Export `expectedEntries`, a literal array of `{ slug, query, hierarchy, format, sections, primaryHref, warning, selector }`. Use strings for slug, query (empty or starting with ?), hierarchy and href, nullable format, ordered string IDs and two boolean flags. Cover all 15 valid entries. Never derive expectations from the implementation |
| #45 → #53–57 | `tests/layout/render.ts` exports `renderFixture(component: string, props: Record<string, unknown>, slots?: Record<string, string>): Promise<string>`. Use repository-relative Astro component paths and trusted synthetic slot markup. Render through the real Programme layout and return complete HTML |
| #58 → #61, #62, #63, #67–71 | `scripts/preview-proposal.ts` exports `preview(inputRoot: string, slugs: Slug[]): Promise<{ baseURL: URL, entries: URL[], close: () => Promise<void> }>`. Render ProgrammePage with pageProps, serve static output on loopback and list every valid variant URL. Reject missing requested inputs. Closing stops the server and removes temporary output |
| #59 → #63 | `tests/generation/route.astro` is the disposable dynamic route for generation tests. Supply synthetic props and a switch to throw for one slug. Exercise the same middleware, wrapper and output checks as production. Keep this route out of `src/pages/` |

Until merged prerequisites exist, #42, #43 and #45 use small inline examples. #59 can use its own route without importing #58. #57 builds minimal template markup in its own tests. #58 composes the section components with the same Astro build settings as production in an isolated route. #63 runs content validation before preview and checks the result with the same static and browser suites as integrated pages.

### Running a preview after setup

Run from the issue worktree root once the named owners have merged. Generate declarations with `node scripts/types.ts`. For component tests use the [targeted commands](acceptance.md#registration). For full pages use one of these explicit selections.

```sh
node scripts/preview-proposal.ts --fixtures bwl psychologie
node scripts/proposals.ts --root . --pages bwl
node scripts/preview-proposal.ts --root . --pages bwl
```

The first command writes fresh reference inputs. The last two validate and serve the example proposal on the current branch. Substitute the proposed slug and explicitly list any already integrated related targets after it. Use only eligible targets. Omit an empty optional related section and its link. Reject incompatible links that remain. Never silently add another worker's programme. Print the temporary base URL and entry links, including `bwl/?intent=apply&format=dual` and `psychologie/?intent=apply&format=virtual` for the pair. Stop with Ctrl+C. Clean up on failure too.

Give each run its own temporary writable input copies, Astro route, build cache, assets, reports and output outside tracked trees. Reject symlinks or overlapping roots that could write through to reviewed files. Check Git status and input/output hashes before and after. Block external requests. Use fictional addresses under `example.invalid` and local images with synthetic rights. For a content PR include actual commands, entries, [change report](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/28#issuecomment-7819214682) and manual results. A preview never changes [integrated coverage](acceptance.md).

## Independent examples

Give both examples linked statements, quoted dated evidence and matching sanitised snapshots. Use distinct image shapes, long and short German copy, admission and career information. Include FAQ on BWL and omit it on Psychologie. Include reciprocal related links. Validate each original with Ajv. Mutate a fresh copy for each negative test and compare a second copy with the original.

### Dual BWL

1. #44 supplies virtual then dual, verified fictional destinations and a dual benefit. Map `bwl-claim-dual-fees` to `bwl-evidence-dual-fees` and its source. #50 checks scope, excerpt, date and rights. #51 finds a verified dual application at `https://example.invalid/bwl/dual`.
2. #52 resolves `bwl/?intent=apply&format=dual#curriculum` to apply, dual and curriculum. Expect `conversion-dual`. #58 builds the neutral page and alternatives. #57 reveals hero, study-formats, admission, overview, curriculum, careers, related, faq, contact. Navigation follows this order after hero. The fragment reaches curriculum.
3. Expect the verified dual hero action, dual card first, both formats available and the benefit linked to `#evidence-bwl-evidence-dual-fees` in hero and card. The link to Psychologie is `../psychologie/?intent=explore`. Change the brochure from dual to virtual. Only the form changes.
4. #60–62 expect one primary action and no errors. Remove the verification in a copy. Expect “Zum Studienmodell” and no direct application for that offering. If a stale direct action survives, #51 reports `destination.unverified` against `[data-primary]` for BWL dual, conversion. #63 fails the run and retains unaffected results.

### Unsupported Psychologie format

1. Supply only virtual and a sourced mandatory restriction. #50 validates both. #52 resolves `psychologie/?intent=apply&format=dual` to `{ intent: 'apply', format: null, section: null }`. #57 selects `conversion-none`. Expect no error for this visitor entry.
2. Expect hero, study-formats, admission, overview, curriculum, careers, related, contact. The warning precedes even the brochure shortcut. Show one virtual card, no comparison, dual benefit or redundant selector. With verified sole application use that destination. Do not propagate dual to related links.
3. Inject `../psychologie/?intent=explore&format=dual` into the BWL related slot. #51 reports `link.unsupported-format` on the originating anchor with the target and reason. In a separate copy remove the restriction. #50 reports `content.required-warning` for Psychologie, returns null and #59 omits that route. #63 reports its dependent checks blocked, still checks BWL and exits nonzero. Neither fault reduces expected coverage.
