# 0002 Generate static pages with Astro from reviewed JSON

## One data model

Generation must reproduce editorial decisions without contacting IU or rerunning an agent. The [generation contract](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/30#issuecomment-7819656597) makes JSON Schema under `data/schemas/` authoritative for reviewed JSON, runtime validation, prompts, fixtures and tests. Generate strict TypeScript declarations before type checking. Handwritten parallel interfaces could drift. Check uniqueness, references and semantic constraints separately.

Keep shared facts on the programme and nest offerings with their own duration, tuition, benefits, availability, additional admission conditions and application destinations. Use stable IDs across copy changes. Separate claims from wording and preserve quantitative qualifiers, units and value shapes. Hierarchies and entry context select reviewed content without changing facts.

Read `programme.json`, `evidence.json` and `destinations.json` under each `data/programmes/<slug>/`, plus the asset catalogue and local images. Use [saved snapshots for audit](0003-evidence.md). Commit only deployable output under `pages/`, with one balanced `<slug>/index.html` per programme, embedded [personalisation inputs](0001-static-personalisation.md) and shared files under `assets/`.

## Renderer and recovery

The [recovery prototype](https://github.com/Tobias-Belch/iu-internationale-hochschule/tree/dcccd098d03c55db00b65ba79210eef32b396104/docs/prototypes/rendering) and [reproduced results](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/35#issuecomment-7820632273) showed repeatable builds and isolated component failures for two synthetic programmes. React allowed a direct catch before each write. We [chose Astro](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/35#issuecomment-7820751929) for built-in routing and bundling, native HTML, plain CSS and isolated scripts without a separate React and esbuild pipeline.

Astro 7.5.2 skipped a route when middleware recorded the exception and returned an empty 500 response. Astro still exited successfully. Regression-test this behaviour with prior output present. The wrapper must report failed programmes, retain healthy pages, leave no stale or partial failed pages and return nonzero even when Astro exits zero. The experiment did not establish recovery from interrupted writes or arbitrary framework failures.

## Rebuilding and acceptance

Git retains approved output and review controls publication, so build directly into `pages/` without a directory swap. Verify ownership and stop if cleanup risks unrelated files or manual edits. Clear old output, validate each programme independently and continue with unaffected routes. A partial build fails acceptance.

Follow the [pinned command contract](https://github.com/Tobias-Belch/iu-internationale-hochschule/issues/31#issuecomment-7820852753) with Node.js 26.13.1, npm 12.2.3 and Astro 7.5.2. Run `npm run setup` online, then `npm run generate`, `npm run validate` and `npm run preview` offline. Never refresh implicitly. Run `npm run check` locally and in CI. Require byte-identical regeneration with fixed inputs, code and dependencies. Detect modified, missing and unexpected files including untracked output before opening a generated-page PR and again in CI.
