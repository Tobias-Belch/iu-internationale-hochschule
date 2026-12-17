# Registering checks and proving coverage

Follow [stack #31](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/31#issuecomment-7820852753), [validation #33](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/33#issuecomment-7821334121) and the [delivery tracker](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/36). These are implementation targets. Report missing tooling explicitly until it lands.

## Registration

The bootstrap owner (#38) owns Node.js 26.13.1, npm 12.2.3, Astro 7.5.2, exact dependencies, lockfile and `npm run setup` (prerequisite checks, npm ci and Playwright Chromium with system dependencies). #41 reconciles #38's scripts with this contract after both merge. #63 completes integration. Only these sequential owners edit package scripts. After setup disable telemetry and work offline except for explicit `npm run refresh` (#49).

The runner owner (#41) declares an explicit registry in `scripts/check.mjs`. Each entry has `id: string`, `owner: number`, `requires: string[]` of check IDs, `inputs: string[]` of required repository paths and `run: () => Promise<number>` returning exit status. Register the following suites up front. Owners add their named tests in their own paths. No shared barrel or package edit is required.

| Owner | Required entry under tests/ | Runner |
| --- | --- | --- |
| #38, #41 | `setup.test.ts`, `check.test.ts` respectively | Vitest |
| #42, #43, #44, #45 | `data/schema.test.ts`, `diagnostics/report.test.ts`, `data/fixtures.test.ts`, `layout/layout.test.ts` | Vitest |
| #46, #47, #48, #49 | `refresh/snapshots.test.ts`, `refresh/destinations.test.ts`, `review/report.test.ts`, `refresh/workflow.test.ts` | Vitest with controlled sources |
| #50, #51, #52 | `validation/content.test.ts`, `validation/links.test.ts`, `personalisation/resolver.test.ts` | Vitest |
| #53, #54, #55, #56 | `components/{choices,sections,navigation,brochure}.test.ts` respectively | Vitest |
| #57, #58, #59, #60 | `personalisation/apply.test.ts`, `components/composition.test.ts`, `generation/generate.test.ts`, `validation/static.test.ts` | Vitest |
| #56, #57, #61, #62 | `browser/{brochure,initialisation,variants,accessibility,journey,first-render}.spec.ts` (#61 owns the middle three after initialisation) | Playwright Chromium |
| #63, #64, #66 | `integration/acceptance.test.ts`, `data/images.test.ts`, `generation/images.test.ts` | Vitest |
| #67–71, #72 | `data/<slug>.test.ts` for each corresponding programme, `integration/pilot.test.ts` | Vitest |

For targeted development run `npm exec -- vitest run tests/data/schema.test.ts` or `npm exec -- playwright test tests/browser/brochure.spec.ts` after setup and type generation. Additional matching tests extend coverage. A filtered run cannot satisfy `npm run check`.

- #41 enables setup tests, runner tests, ESLint (including both [required native interaction rules](../requirements.md#required-accessibility-validation)), strict TypeScript and Astro diagnostics. Run #42's `node scripts/types.ts` before type checks as soon as schemas land. Run all available unit, integration and browser suites, generation, validation and output comparison. Parallelise only independent work in separate directories.
- During bootstrap, register each row per owner. Activate an owner when **any** of its exclusive implementation or test paths in the child issues of #36 appears in the proposed tree or merged base. Use exact owned files or exclusive directories, never a shared parent or a path inherited from a previous owner. For example, #63 activates on `scripts/failures.ts`, `src/validation/run.ts` or `tests/integration/acceptance.test.ts`, never on `package.json`. Exclude #66's `images.ts` and `images.test.ts` from #59's directory triggers. Compare with the PR base or pre-push revision in CI and include tracked HEAD for working-copy deletions. Report every absent future owner by name as pending. If a required comparison revision is unavailable, report the gap and fail that comparison. A fresh standalone checkout checks HEAD and its working tree against the committed stage minima.
- Once activated, require all listed entries for that owner. #63 makes #42–63 suites unconditional. #66 additionally requires #64 and #66, #72 requires #67–68 and #72 as well, #73 requires all. Reject stage regression, duplicate IDs, unknown dependencies, cycles, missing modules, empty runs, skipped required tests and subprocess failures. Reconcile expected IDs with actual results. Discovery may add checks only. Run unaffected checks after failures and identify blocked dependants.
- #41 owns `scripts/validate.mjs` and `scripts/check.mjs` until #63. CI uses pinned Linux actions, setup and the identical check command on PRs and pushes to main. Always publish the summary and retain JSON, including on failure. #63 connects reports, browser checks and controlled failures without requiring a production route before #72.

## Page selection

`scripts/coverage-stage.json` contains exactly one key, e.g. `{"stage":"fixtures"}`. Reject missing, malformed or unknown stages. The slug order below also maps to #67–71 in order. Never infer the stage, expected routes or checks from successful output.

| Writer | Stage | Required integrated output under pages/ | Still outstanding |
| --- | --- | --- | --- |
| #41 | `fixtures` | No committed output. Test disposable [fixtures](fixtures.md) as suites land | All five pages |
| #66 | `images` | Five catalogue images in `assets/images/`, byte-identical. Zero programme HTML files | All five pages |
| #72 | `pilot` | Images, shared assets and `<slug>/index.html` for `bwl`, `psychologie` | Three pages |
| #73 | `submission` | Pilot plus `soziale-arbeit`, `gesundheitsmanagement`, `wirtschaftspsychologie` and their required assets | Manual review and final verification |

Allow only the next transition by the named integration owner. From #41, reject any reduced stage when the merged base specifies submission or any of the three additional programme HTML paths is tracked in HEAD, the index or the comparison base. #73 sets submission permanently. No CLI flag, environment override, missing file or fixture result can downgrade it. An explicit full submission check always requires five even at earlier stages. A successful interim command reports **incomplete submission** and names the outstanding programmes. Proposal checks run additionally and never extend or shrink the integrated set.

### Commands and modules

After setup run `npm run generate`, `npm run validate`, `npm run preview` for integrated review. Preview serves unchanged pages via Astro. `npm run dev` uses Astro dev. Use the [isolated preview](fixtures.md) before integration. `npm run check` is the full automated entry for the current stage. #63 exposes `node scripts/validate.mjs --submission` for full coverage and `node scripts/failures.ts` for the same negative suite used in acceptance.

The generator owner (#59) defines `Selection` in `src/generation/index.ts` with `inputRoot: string`, `outputRoot: string`, `slugs: Slug[]` and `stage: 'fixtures' | 'images' | 'pilot' | 'submission'`. Roots are absolute. Fixture calls require explicit non-empty slugs and disposable output. Integrated calls must exactly match the stage table. #60 and parallel workers take explicit arguments without importing unmerged siblings.

| Producer → consumer | Named entry point | Result |
| --- | --- | --- |
| #59 → `scripts/generate.ts`, #63 | `src/generation/index.ts` `generate(selection: Selection)` | Promise of `{ written: string[], blocked: Slug[], diagnostics: Diagnostic[] }`. Paths relative to output root |
| #66 → #59 wrapper | `src/generation/images.ts` `copyImages(inputRoot: string, outputRoot: string)` | Promise of relative image paths, throw on unsafe or missing input |
| #60 → #61, #63 | `src/validation/matrix.ts` `matrix(programmes: Programme[])` | `Variant[]`, each with `slug: Slug`, `hierarchy` (one of the three keys), `format: Format \| null`, `path: string` (relative URL with query) |
| #60 → #63 | `src/validation/coverage.ts` `checkCoverage(expected: Slug[], programmes: Programme[], observed: Variant[])` | `Diagnostic[]` for omissions, duplicates and extras |
| #60 → #63 | `src/validation/html.ts` `checkHtml(html: string, variant: Variant, bundle: Bundle)` | `Diagnostic[]` for documents and composed variants |
| #61 → #63 | `src/validation/browser.ts` `checkBrowser(baseURL: URL, variants: Variant[])` | Promise of `{ cases: BrowserCase[], diagnostics: Diagnostic[] }` |
| #63 → check and validate | `src/validation/run.ts` `validate(selection: Selection)` | Promise of `{ variants: Variant[], cases: BrowserCase[], diagnostics: Diagnostic[] }` with observed coverage |

The #59 command regenerates declarations first. Guard cleanup against unrelated paths, symlinks, manual edits and unrelated files. Clear safe owned output and build directly into `pages/` for integrated stages. The wrapper loads `src/generation/images.ts` by path for every integrated stage (fail if missing) and uses the disposable route until #72 supplies `src/pages/[programme].astro`. Generate only eligible routes. Record middleware exceptions, discard partial and stale files and compare actual routes with expected routes even on Astro exit zero. Continue on healthy pages. Compare clean rebuild bytes against Git including modified, missing and untracked files. Reject unexpected assets, snapshots, fixtures and reports.

## Coverage and failure evidence

The matrix owner (#60) independently requires each selected programme, at least one offering each, both BWL formats, virtual only for Psychologie and all three [hierarchies](interfaces.md#presentation). For each hierarchy test no preference plus each supported format. The pair gives 9 + 6 = 15 entries and 60 initial scenarios. Nine synthetic offerings across five give 42 and 168. Count actual reviewed offerings for submission. Require one result per variant at each Chromium width (320, 390, 768, 1280 CSS pixels). Count missing, failed and blocked cases separately.

### Browser case reconciliation

#61 exports `BrowserCase` from `src/validation/browser.ts` with `variant: Variant`, `viewport: number` (CSS pixels), `state: string` and `outcome: 'passed' | 'failed' | 'blocked'`. Return one record per case, including successes without diagnostics. Use `initial` for first load and distinct stable names for each interaction and journey step. Preserve partial results on failure.

#63 builds expected keys (slug, hierarchy, nullable format, viewport, state) before execution from #60's required matrix, the four widths and an explicit plan of applicable states. Keep initial and interaction totals separate. Record known prerequisite blocks against their keys. Reconcile returned records before aggregation. Emit an error for each missing, duplicate or unexpected key. Never fill gaps from planned runs or diagnostic counts.

For each browser check, #63 supplies #43 with `expected` (planned keys), `observed` (distinct expected keys that ran, including failures) and separate numeric `failed`, `blocked` and `missing` counts. Count each key once. A failure takes precedence over a pass and either takes precedence over a block. Missing means neither run nor explicitly blocked. Print and persist these counts. Any discrepancy, failure or block forces exit 1.

In `tests/integration/acceptance.test.ts`, start with 60 passing initial cases for the pair (exit 0). Drop the final 1280 px record, then separately replace it with a copy of the first record. Both runs must report 60 expected, 59 observed, one missing and exit 1. Only the substitution also reports a duplicate. Repeat with a failed or blocked final case. Expect respectively 60 observed with one failure or 59 observed with one block, neither missing, both exit 1.

### Required checks

- #60 uses HTML-validate and the [quality requirements](../requirements.md#required-quality-checks-for-every-page-and-variant). #51 audits links and evidence at root and under a project subdirectory. #61 checks order, content, action, benefit, warning, overflow, history, reload, fragments, invalid entries, keyboard behaviour and disabled scripts. Run axe-core initially and after each interaction. Fail WCAG 2.2 A and AA violations and send inconclusive results to review.
- #56 and #61 check fictional editable defaults, native errors, safe Enter without scripts, repeated activation, disabled button, spinner, announced “Wird gesendet …” then “Anfrage erfolgreich simuliert.” after 2.5 seconds. Assert no data in requests, storage, logs or URLs. #62 records early frames on both reference pages under normal and throttled delivery, exceptions, delayed parsing and late timers. Reject flashes, shifts, broken focus and swaps after fallback. Include a deliberately visible wrong frame as a detector control.
- #63 injects missing essential evidence, invalid references, a missing warning, optional conflict, missing rights, unverified direct application, renderer failure with stale output, missing/modified/extra files and accessibility violations into disposable copies. Require the expected rule, scope, surviving files and child exit status. A permitted omission warns, a correctly labelled fallback remains usable and a false direct action fails. Repeat a clean run to demonstrate recovery.

### Diagnostic contract

The reporting owner (#43) exports `Diagnostic` and `report(results: CheckResult[], reportRoot: string)` from `src/diagnostics/index.ts` for #46–63. #41 can initially write the same report format independently. Each CheckResult has `id: string`, `status: 'passed' | 'failed' | 'blocked' | 'pending'`, `diagnostics: Diagnostic[]` and `expected: number`, `observed: number` for case counts. Report returns a promise of `{ exitCode: 0 | 1, reviewRequired: boolean, summary: string }`.

```json
{
  "severity": "error",
  "stage": "links",
  "rule": "link.unsupported-format",
  "programme": "bwl",
  "offering": "bwl-dual",
  "hierarchy": "conversion",
  "viewport": 390,
  "entry": { "intent": "apply", "format": "dual", "section": "curriculum" },
  "state": "initial",
  "field": null,
  "element": "[data-slot=related-links] a",
  "reason": "The generated Psychologie link requests unsupported dual study."
}
```

All keys are present. Use strings except numeric CSS width and the sanitised entry object. Use null for inapplicable context or location. Supply a JSON Pointer or selector when possible. Keep stage, stable rule, severity and actionable reason non-empty. Severity is `error`, `warning` or `review-required`. Errors and failed or blocked required checks force exit 1. `warning` records permitted omissions. `review-required` leaves human acceptance open even on automated exit 0. Pending is reserved for explicitly future work.

Sort by check ID, programme, hierarchy, offering, viewport, state, rule and location with deterministic ties. Escape output and exclude personal data. Print variant counts per programme, category results, severity totals, details and exit status. Write `report.json` and `report.md` in an untracked report root outside pages. Retain sanitised screenshots and Playwright traces on failure and relevant first-render recordings. #48 and #63 provide PR checklists by variant and interaction with revision, reviewer, expected and observed results and open findings. Repeat affected checks after edits. #75 verifies from a fresh checkout. [Independent review and candidate acceptance](../agents/review.md) remain separate.
