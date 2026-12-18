# Check public destinations

Follow the [evidence decision](../adr/0003-evidence.md#destination-checks).
During explicit refresh, call `verifyDestinations(targets, proposalRoot)` once
per fresh absolute proposal directory. Supply reviewed public URLs and stable
destination IDs, including source links. Keep personal details and session
links out of inputs. The function exclusively creates `destinations.json`
and returns the same array plus diagnostics. Related records pass through
for offline checks. Malformed or unsupported inputs produce errors and are
omitted. Treat errors as a failed refresh. Preserve reviewed inputs.

After setup and `node scripts/types.ts`, exercise the local server with
`npm exec -- vitest run tests/refresh/destinations.test.ts`. To repeat an
explicit public check from the repository root before submission, run

```sh
node --use-env-proxy --use-system-ca --input-type=module <<'JS'
import { mkdtemp } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { verifyDestinations } from './src/refresh/destinations.ts'
const root = await mkdtemp(join(tmpdir(), 'iu-refresh-'))
const result = await verifyDestinations([{
  id: 'psychologie-destination-source', purpose: 'source',
  url: 'https://www.iu.de/bachelor/psychologie/'
}], root)
console.dir(result, { depth: null })
if (result.diagnostics.length) process.exitCode = 1
JS
```

Only HTTPS editorial paths on iu.de and its www, apply and bewerbung hosts
are supported. Query strings, numeric or encoded paths and unrecognised
redirects require separate review. Check original and final URLs and each
redirect before retaining proposals. The UTC date records the observation
without expiry. Recheck live before submission.

Chromium inspects the final HTML with scripts and further requests blocked.
Check the recorded fragment and purpose against the linked document.
A source heading establishes document availability only. Verify each claim
against its saved passage. For applications the checker looks for a single
recognisable form and reads active programme and format selections from
visible selects or checked radios. It retains only known values. No form
interaction is required. External styles, script-driven changes and
unsupported controls need human review. Review actual labels and selections
before approving any application link. Use “Zum Studienmodell” where
preservation cannot be confirmed.
