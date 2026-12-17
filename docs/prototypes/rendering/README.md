# Programme rendering recovery

Follow-up to issue 35 using the earlier synthetic BWL and Psychologie fixtures and templates. The verified run used Node 26.15.0 and npm 11.19.1 on Linux x64. The lockfile pins React and React DOM 19.3.1, esbuild 0.28.2, Astro 7.5.2, Vite 8.4.4, Rolldown 1.5.1 and parse5 8.1.1.

From this directory, run `npm ci`, then:

```sh
npm run compare
```

The comparison runs seven scenarios per renderer and saves logs, file snapshots and a JSON report with SHA-256 hashes under `.rendering-*/`. It exits zero when all assertions pass, including the expected failing builds. To run one build directly, use `npm run build -- astro first` (or `react first`). That command writes to this prototype's `dist/`, resets its output and caches and exits 1 in the example. The other scenario arguments are `clean`, `missing`, `second` and `both`.

## Observed results

Each exit cell shows **overall / renderer**. Paths in the table are relative to `dist/`. Every run below retained both shared public files, `styles/programme.css` and `assets/lesehinweis.txt`, with their source bytes.

| Scenario | React | Astro | HTML left by both | Programme render attempts |
| --- | --- | --- | --- | --- |
| Clean 1 and clean 2 | 0 / 0 each | 0 / 0 each | `bwl/index.html`, `psychologie/index.html` | BWL, Psychologie |
| BWL missing essential evidence | 1 / 0 | 1 / 0 | `psychologie/index.html` | Psychologie |
| First programme (BWL) throws | 1 / 0 | 1 / 0 | `psychologie/index.html` | BWL, Psychologie |
| Second programme (Psychologie) throws | 1 / 0 | 1 / 0 | `bwl/index.html` | BWL, Psychologie |
| Both programmes throw | 1 / 0 | 1 / 0 | None | BWL, Psychologie |
| Successful rebuild immediately after both throw | 0 / 0 | 0 / 0 | `bwl/index.html`, `psychologie/index.html` | BWL, Psychologie |

Both clean builds and the final rebuild had identical file sets and bytes within each renderer. Every surviving HTML file matched that renderer's clean build by direct byte comparison. The four clean HTML files also matched their counterparts from the earlier fail-fast prototype byte for byte. React and Astro emitted different HTML bytes, with equivalent parsed document trees after ignoring formatting-only whitespace and attribute order. Both preserved the literal inline head script.

The missing and exception cases started with both previous pages, both assets, dummy partial files `bwl/index.html.part` and `psychologie/index.html.part`, and `.prerender/seed.mjs`. Shared cleanup removed the seeded partials and debris. Failed routes produced no HTML or new partial files. No case left framework debris in `dist/`. The final rebuild started from the two public files left by the preceding failure, without reseeding old pages.

The missing-evidence diagnostic was `[prevalidation] bwl: missing essential evidence`. The component exceptions produced `[render-error] bwl: Deliberate render exception: bwl` and/or the corresponding `psychologie` message. Astro additionally warned that it skipped writing each failed route because its response had status 500 and an empty body. Its build summary still counted two pages in the all-failed case, while the file inventory contained only the shared assets.

## Changes from the fail-fast prototype

- **Shared control.** [The harness](probe.mjs) clears the whole output before each build and passes a single prevalidated manifest. [The fixture module](shared.ts) supplies both templates with the same input, assets and exception trigger. Recovery adds a failure journal and a reporting helper. The wrapper reads the journal and returns 1 for recorded render or validation errors after rendering finishes. An uncaught renderer failure still propagates as a failed build.
- **React.** [The runner](react-build.tsx) wraps just `renderToStaticMarkup` in a `try/catch`, records the failure and continues the existing loop. The file write stays after successful rendering and outside the catch. Relative to the baseline, the renderer-specific recovery is one local catch with a report and `continue`.
- **Astro.** [The dynamic route](src/pages/%5Bprogramme%5D.astro) still supplies `getStaticPaths`. The template moved into [a child component](src/Programme.astro) so the fixture throws during child rendering. [A 15-line middleware](src/middleware.ts) catches the rejected `next()` for prerendered programme routes and supplies a bodyless 500 response. Astro 7.5.2 skips that route, continues its normal static build and carries out its own prerender cleanup. The wrapper supplies the failing process status because the Astro CLI completes with exit 0. This behaviour is checked against the pinned version.

Each case used one esbuild compilation and React rendering loop, or one default `astro build`. There were no recovery reruns, and the attempt traces show one render per eligible programme. The final rebuild is a separate successful test case. The earlier unhandled first exception stopped both builds and left seven Astro `.prerender/` files. Here Astro completes its cleanup because the exception is handled within the route.

The experiment covers component rendering in the default static pipeline. It does not exercise build setup or `getStaticPaths` exceptions, streaming SSR, filesystem write interruptions, atomic deployment, CSS or script execution in a browser, performance or other framework versions. The seeded partial files test stale-output removal, while the injected exceptions test that a failed render never creates a page. As in the baseline, cleanup happens at the start of the build, so this directory does not act as a last-known-good deployment.
