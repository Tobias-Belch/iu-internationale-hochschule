import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { compile } from 'json-schema-to-typescript'

const options = {
  bannerComment: '',
  ignoreMinAndMaxItems: true,
  $refOptions: { resolve: { external: false } },
}
const declarations = []
for (const name of ['programme', 'evidence', 'source', 'asset', 'destination']) {
  const schema = JSON.parse(await readFile(`data/schemas/${name}.schema.json`, 'utf8'))
  // Snapshot files are separate from the catalogue.
  if (name === 'source') {
    declarations.push(await compile(schema.definitions.Snapshot, 'Snapshot', options))
  }
  declarations.push(await compile(schema, schema.title, options))
}

await mkdir('node_modules/.generated', { recursive: true })
await writeFile('node_modules/.generated/domain.d.ts', declarations.join('\n'))
