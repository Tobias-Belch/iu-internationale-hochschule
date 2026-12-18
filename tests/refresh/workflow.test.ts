import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { writeFixtures } from '../fixtures/index.ts'
import catalogue from '../../data/sources/catalogue.json'

const roots: string[] = []
async function temporary() {
  const path = await mkdtemp(join(tmpdir(), 'workflow-'))
  roots.push(path)
  return path
}
afterEach(async () => {
  for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true })
})

function run(cwd: string, script: string, stub: string, ...args: string[]) {
  return spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(stub),
    resolve('scripts', script), ...args], { cwd, encoding: 'utf8', env: { ...process.env, TMPDIR: cwd } })
}

it('keeps successful snapshots and checks links after a disconnected source', async () => {
  const cwd = await temporary()
  const result = run(cwd, 'refresh.ts', `
    globalThis.fetch = async url => {
      if (String(url) === ${JSON.stringify(catalogue[0].url)}) throw Error('private detail')
      return new Response('<main><h1>Studium</h1><p>Start: heute</p></main>',
        { headers: { 'Content-Type': 'text/html' } })
    }`)
  expect(result.status).toBe(1)
  expect(result.stderr).toContain(catalogue[0].id)
  expect(result.stderr).not.toContain('private detail')
  const root = JSON.parse(result.stdout).proposal
  const next = catalogue[1]
  expect(await readFile(join(root, 'data/sources/snapshots', next.programme, next.id + '.json'), 'utf8'))
    .toContain('heute')
  const records = JSON.parse(await readFile(join(root, 'destinations.json'), 'utf8'))
  expect(records).toHaveLength(catalogue.length)
  expect(records[0].verification.result).toBe('inconclusive')
  expect(records[1].verification.result).toBe('verified')
}, 90000)

it('reports original disputed text offline, repeats exactly and isolates malformed proposals', async () => {
  const base = await temporary()
  const root = await temporary()
  await writeFixtures(base)
  const [bwl] = await writeFixtures(root)
  const report = () => run(root, 'review.ts', 'globalThis.fetch = () => process.exit(99)',
    '--base', base, '--root', root, '--revision', 'a'.repeat(40), '--pages', 'bwl', 'psychologie')
  expect(report().status).toBe(0)
  bwl.programme.applyIntro = { text: 'Neue Aussage', claimIds: ['bwl-claim-missing'] }
  await writeFile(join(root, 'data/programmes/bwl/programme.json'), JSON.stringify(bwl.programme))
  await writeFile(join(root, 'data/programmes/psychologie/programme.json'), '{')
  const failed = report()
  expect(failed.status).toBe(1)
  expect(failed.stdout).toContain('Neue Aussage')
  expect(failed.stdout).toContain('Omitted')
  expect(failed.stdout).toContain('Diff unavailable')
  expect(report().stdout).toBe(failed.stdout)
}, 60000)
