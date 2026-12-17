# Shared interfaces for programme pages

These are implementation contracts for the numbered owners in [tracker #36](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/36). Paths start at the repository root. Each producer owns its exports and tests. Consumers import only merged prerequisites. See [isolated examples](fixtures.md) and [check registration](acceptance.md).

## Reviewed input

[Generation decision #30](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/30#issuecomment-7819656597) makes JSON Schema authoritative. #42 supplies `data/schemas/<name>.schema.json`. Use the absolute identifier `https://github.com/Tobias-Belch/iu-internationale-hochschule/data/schemas/<name>.schema.json` as `$id`, register locally in Ajv and resolve references offline. The identifiers need no HTTP server. For example, the programme ID for schema lookup is `https://github.com/Tobias-Belch/iu-internationale-hochschule/data/schemas/programme.schema.json`.

| Name | Root type | JSON relative to input root | Writer → readers |
| --- | --- | --- | --- |
| programme | Programme | `data/programmes/<slug>/programme.json` | #67–71 → #50, #52, #58–60 |
| evidence | Evidence[] | `data/programmes/<slug>/evidence.json` | #67–71 → #48, #50, #55 |
| destination | Destination[] | `data/programmes/<slug>/destinations.json` | #47 proposes, #67–71 commit → #51, #58 |
| source | Source[] | `data/sources/catalogue.json` | #46 → #47, #48, #50 |
| asset | Asset[] | `data/assets/catalogue.json` | #64 → #50, #58, #66 |

The schema owner (#42) names array items and nested definitions in the schemas. `node scripts/types.ts` uses json-schema-to-typescript to emit untracked `node_modules/.generated/domain.d.ts` with the named exports above plus `Offering`, `Statement`, `Claim`, `Snapshot` (source definition) and `Verification` (destination definition). Re-export types from `src/data/schema.ts` for all consumers. Its `parseRecord(name, value: unknown)` takes a table name and returns the corresponding typed root or throws an error with schema ID, JSON Pointer and reason. #42 uses inline tests and has no dependency on #43 or #44.

Use these type aliases in that same module. They join generated records without restating their fields.

```ts
type Slug = Programme['slug']
type Format = Offering['format']
type Bundle = {
  programme: Programme
  evidence: Evidence[]
  destinations: Destination[]
  sources: Source[]
  snapshots: Snapshot[]
  assets: Asset[]
}
```

- Use stable lower-case kebab-case IDs. Programme ID is the slug, offering ID is `<slug>-<format>`, format is `dual` or `virtual`. Prefix local record IDs with the slug and kind, e.g. `bwl-claim-dual-fees`. Check uniqueness per kind and resolve references by ID independently of array order or wording.
- `Programme.offerings` holds offering-specific duration, tuition, availability, admission additions, benefits and application destination IDs. Keep shared facts on the programme. `Statement.claimIds[]` → `Programme.claims[].id` → `Claim.evidenceIds[]` → `Evidence.id` → `Evidence.sourceId` → `Source.id`. Require support for every factual statement. Preserve unit, qualifier and value shape under [the quantitative rules](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/30#issuecomment-7819656597).
- The collector (#46) stores sanitised `Snapshot` JSON at `data/sources/snapshots/<slug>/<sourceId>.json` under a proposal root. #67–71 commit their own reviewed copies. Match source ID, exact URL, retrieval date, snapshot path, location and excerpt. Preserve relevant structure and conflicting observations. Global navigation cannot establish an offering. Resolve asset IDs to catalogue records and local files under `data/assets/images/`. #66 copies bytes to `pages/assets/images/`.
- Keep destination ID, purpose, original URL and dated verification distinct from action wording. Include redirects, status, final URL, fragment result, expected and observed programme and format, result and evidence. Follow [#29](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/29#issuecomment-7819280487) without time-based expiry.

## Collection and validation

Roots are absolute directory strings. Async operations below return promises. `Diagnostic` comes from [#43](acceptance.md). A failed item contributes diagnostics while independent items continue.

| Producer and named export | Input → resolved result | Consumer |
| --- | --- | --- |
| #46 `src/refresh/snapshots.ts` `collectSnapshots` | `(sources: Source[], proposalRoot: string)` → `{ snapshots: Snapshot[], diagnostics: Diagnostic[] }` | #49 `scripts/refresh.ts` |
| #47 `src/refresh/destinations.ts` `verifyDestinations` | `(targets: Destination[], proposalRoot: string)` → `{ destinations: Destination[], diagnostics: Diagnostic[] }` including public source checks | #49 refresh |
| #50 `src/validation/content.ts` `validateContent` | `(inputRoot: string, slug: Slug)` → `{ bundle: Bundle \| null, diagnostics: Diagnostic[] }` after evidence and rights checks | #50 `scripts/proposals.ts`, #59 generation, #63 validation |
| #48 `src/review/index.ts` `renderReview` (synchronous) | `(base: Bundle[], proposed: Bundle[], diagnostics: Diagnostic[], revision: string)` → Markdown string with diff and unchecked review lists | #49 then #63 `scripts/review.ts` |
| #51 `src/validation/links.ts` `auditLinks` | `(outputRoot: string, bundles: Bundle[], slug: Slug, url: URL, html: string)` → `Diagnostic[]` for this variant | #63 static and browser validation |

Use a fresh proposal root separate from reviewed inputs. Only explicit refresh goes online. Apply [snapshot collection](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/27#issuecomment-7819134759) and [PR review](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/28#issuecomment-7819214682) separately. #50 returns null for blocked pages, filters unsupported optional material with reasons and leaves the original proposal intact for the diff. Report malformed files separately even when no typed diff is possible.

## Presentation

The destination owner (#51) exports `resolveApplication(offering: Offering, destinations: Destination[]): Destination | null` from `src/data/destinations.ts`. Return only a matching ID with verified application purpose and exact programme and format. #52 consumes this for the hero and cards.

The resolver owner (#52) supplies these synchronous exports in `src/personalisation/`. Follow [#32](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/32#issuecomment-7821158554). #58 calls them at build time. #57 uses the same context logic with public selection data.

- `hierarchies.ts` exports `hierarchies`, a record keyed by `balanced`, `conversion`, `exploration` with the ordered section IDs below. `Hierarchy` is its key type.
- `context.ts` exports `resolveEntryContext(url: URL, programme: EntryRules): EntryContext`. `EntryRules` has `formats: Format[]` and `sections: string[]` of available fragment IDs. Return `{ intent: 'apply' | 'explore' | null, format: Format | null, section: string | null }`. Validate each independently, case sensitively. Missing, invalid, unsupported or repeated query keys (even identical) clear only that field. Ignore unrelated keys. Match fragments without the hash. Never interpolate unchecked input.
- `presentation.ts` exports `resolvePresentation(programme: Bundle, entryContext: EntryContext, hierarchies: typeof import('./hierarchies').hierarchies): Presentation`. Supply related target formats through the bundle's related destination records, checked against selected pages by #58. Return `{ hierarchy, sections, navigation, intro, benefit, primary, cards, defaults, related }`. Use the component property types below for intro, nullable benefit, primary and defaults. Cards are ordered pairs `{ offering: Offering, action: ActionRef }` in an array. Related entries are `{ label: Statement, href: string }` in an array. Keep inputs immutable.

| Hierarchy | Ordered IDs from the [student journey](../student-journey.md) |
| --- | --- |
| balanced | hero, overview, careers, study-formats, curriculum, admission, related, faq, contact |
| conversion | hero, study-formats, admission, overview, curriculum, careers, related, faq, contact |
| exploration | hero, overview, curriculum, careers, related, admission, study-formats, faq, contact |

Each section has matching `id` and `data-section`. Return present IDs as `sections`. Return `navigation` as ordered `{ id: string, label: string }[]` excluding hero. Omit absent optional sections and links together. Keep `#brochure` inside curriculum and `#sources` after the ordered sections. Include both as fragment targets. A fragment changes neither hierarchy nor selected format.

Use balanced for null intent, conversion for apply and exploration for explore. Balanced points to `#study-formats`, exploration to `#curriculum`. Conversion with multiple unselected formats asks for a choice. With a selected or sole offering use the verified application or “Zum Studienmodell” linking to `#study-formats`. Cards use `id="offering-<format>"` and can target verified format information. Keep alternatives visible. Only an explicit supported selection promotes its card, benefit and editable preference. Related links use `../<slug>/?intent=explore` plus the selected format only when supported there.

## Astro composition

Paths below are relative to `src/components/` unless specified. Each component declares local `Props`. Use structural props for parallel work, with type-only imports from #42. #58 checks compatibility at composition. No component reads URLs or chooses the hierarchy.

| Owner → consumer | Component | Required properties and slots |
| --- | --- | --- |
| #45 → #53–58 | `../layouts/Programme.astro` | `title: string`. German document, critical CSS, named `head`, skip link to the single `main#programme` containing the default slot, then named `end` |
| #55 → #53, #54, #58 | `Claim.astro`, `Sources.astro` | Both receive `citations: Citations`. Claim also takes `statement: Statement`. Sources renders the referenced entries once |
| #55 → #58 | `SectionNavigation.astro` | `items: { id: string, label: string }[]` in one row with native fragment links |
| #53 → #53, #58 | `Action.astro`, `Warning.astro` | Action takes `action: ActionRef`. Warning takes `statement: Statement` and `citations: Citations` |
| #53 → #58 | `Hero.astro` | `programme: Programme`, `citations: Citations`, `warning: Statement \| null`, `intro: Statement`, `benefit: Statement \| null`, `primary: ActionRef`. Include secondary brochure shortcut |
| #53 → #58 | `StudyFormats.astro` | `cards: { offering: Offering, action: ActionRef }[]`, `citations: Citations`, `partial: boolean` |
| #54 → #58 | `Overview.astro`, `Curriculum.astro`, `Careers.astro`, `Admission.astro`, `FAQ.astro`, `Contact.astro` | `statements: Statement[]`, `citations: Citations`. Contact also takes `destinations: Destination[]`. Curriculum ends with named slot `brochure` |
| #54 → #58 | `Related.astro` | `items: { label: Statement, href: string }[]`, `citations: Citations` |
| #56 → #58 | `Brochure.astro` | `defaults: { programme: Slug, format: Format \| null }`, `formats: Format[]`. Omit a sole-format selector |
| #57 → #58 | `EntryScripts.astro` | `phase: 'head' \| 'end'`, `rules: PageRules` in corresponding layout slots |

`Citations` is `{ claims: Claim[], evidence: Evidence[], sources: Source[] }`. The navigation owner (#55) exports it from `src/client/navigation.ts`. Keep `data-claim="<claimId>"` with the text and accessible markers linking to `#evidence-<id>` for each supporting record, including alternatives. Each target links to the precise public URL. Expose only public details.

`ActionRef` is the action prop type in #53, structurally shared with #52. Use `{ label: string, primary: boolean, href: string, destinationId: Destination['id'] | null }`. Null identifies an internal jump. Check external href and purpose against the ID. Mark exactly one active hero action with `data-primary` and outbound actions with `data-destination="<id>"`.

The composer (#58) exports `pageProps(bundle: Bundle, eligible: Bundle[])` from `src/data/page-props.ts`. Return `{ bundle, rules, variants }` with variants keyed by `<hierarchy>-<format-or-none>` and values of type Presentation. `ProgrammePage.astro` takes these props for preview and #72's `src/pages/[programme].astro`. Render complete `balanced-none` HTML once. Place navigation immediately after hero. Render the [Psychologie restriction](../student-journey.md#information-needed-before-applying) before all application and brochure actions, outside replaceable content.

### Browser hand-off

The composer embeds escaped JSON rules in `script#entry-rules[type="application/json"]` via the head phase. Escape literal less-than signs. Exclude private evidence, raw query strings and form values. For each replaceable fragment, #53 and #54 export a named renderer mode on the owning component via optional `fragment` prop (the slot name). In this mode emit only the slot contents. In normal mode they expose live `data-slot` targets for `intro`, `benefit`, `primary`, `cards` and (when present) `related-links`. #58 supplies inert `template[data-slot][data-variant]` for each target and each alternative key using the same fragment markup with markers. Use the same fragment mode for live contents and template bodies. Keep stable wrappers, including an empty benefit target. #57 exports `PageRules` from `src/client/initialise.ts` as `EntryRules & { variants: Record<string, { sections: string[], defaults: Presentation['defaults'] }> }`. The composer builds this projection for the scripts. Reorder existing navigation links by section ID.

The #57 module `src/client/initialise.ts` exports `initialise(document: Document, url: URL): void` for the inline head. Register recovery before guarding personalised entries. Leave neutral and script-free pages visible. The end script invokes `src/client/apply.ts` `apply(document: Document): boolean` using the saved key and start time. Validate unique targets and templates, prepare replacements, section order, navigation and defaults on a detached main. Check elapsed time immediately before a single swap. Return true only on commit. On error or at 500 ms reveal balanced and permanently cancel this load, even if the timer ran late. Honour fragments and native focus in the final order. Bind navigation and brochure handlers after commitment or delegate from a stable ancestor. Never fetch data at runtime.
