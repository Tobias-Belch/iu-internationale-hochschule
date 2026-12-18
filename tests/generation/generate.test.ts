import { spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, expect, it } from 'vitest'
import { generate, type Selection } from '../../src/generation/index.ts'
import { writeFixtures } from '../fixtures/index.ts'

const work = mkdtempSync(join(tmpdir(), 'generation-'))
const outputRoot = join(work, 'output')
const inputRoot = join(work, 'input')
const pair: Selection = { inputRoot, outputRoot, slugs: ['bwl', 'psychologie'], stage: 'fixtures' }
afterEach(() => rmSync(work, { recursive: true, force: true }))

function failure(selection: Selection, cwd = process.cwd()): Awaited<ReturnType<typeof generate>> {
  const child = spawnSync(process.execPath, ['--input-type=module', '-e',
    "import { run } from './scripts/generate.ts'; await run(JSON.parse(process.argv[1]))",
    JSON.stringify(selection)], { cwd, encoding: 'utf8' })
  expect(child.status).toBe(1)
  return JSON.parse(child.stdout)
}

it('recovers byte-for-byte after evidence and renderer failures, then protects edits', async () => {
  mkdirSync(inputRoot)
  await writeFixtures(inputRoot)
  const files = ['bwl/index.html', 'psychologie/index.html']
  const bytes = () => files.map(file => readFileSync(join(outputRoot, file)))
  expect((await generate(pair)).written).toEqual(files)
  const clean = bytes()
  const evidence = join(inputRoot, 'data/programmes/bwl/evidence.json')
  const original = readFileSync(evidence)
  writeFileSync(evidence, '[]')
  const invalid = failure(pair)
  expect(invalid.blocked).toEqual(['bwl'])
  expect(invalid.diagnostics).toContainEqual(expect.objectContaining({ severity: 'error', programme: 'bwl' }))
  expect(readdirSync(outputRoot)).toEqual(['psychologie'])
  expect(readFileSync(join(outputRoot, files[1]))).toEqual(clean[1])
  writeFileSync(evidence, original)
  expect((await generate(pair)).written).toEqual(files)
  expect(bytes()).toEqual(clean)

  const failed = failure({ ...pair, throwFor: 'bwl' })
  expect(failed.blocked).toEqual(['bwl'])
  expect(failed.diagnostics.filter(item => item.severity === 'error').map(item => item.rule))
    .toEqual(['generation.renderer', 'generation.unexpected'])
  expect(readdirSync(outputRoot)).toEqual(['psychologie'])
  expect(readFileSync(join(outputRoot, files[1]))).toEqual(clean[1])
  expect((await generate(pair)).written).toEqual(files)
  expect(bytes()).toEqual(clean)

  const second = failure({ ...pair, throwFor: 'psychologie' })
  expect(second.blocked).toEqual(['psychologie'])
  expect(second.written).toEqual([files[0]])
  expect(readFileSync(join(outputRoot, files[0]))).toEqual(clean[0])
  const both = failure({ ...pair, throwFor: pair.slugs })
  expect(both.blocked).toEqual(pair.slugs)
  expect(both.diagnostics.filter(item => item.rule === 'generation.renderer')).toHaveLength(2)
  expect(readdirSync(outputRoot)).toEqual([])
  expect((await generate(pair)).written).toEqual(files)
  expect(bytes()).toEqual(clean)

  const sentinel = join(outputRoot, 'keep')
  writeFileSync(sentinel, 'sentinel')
  await expect(generate(pair)).rejects.toThrow('Unowned')
  expect(readFileSync(sentinel, 'utf8')).toBe('sentinel')
  expect(bytes()).toEqual(clean)
  rmSync(sentinel)
  symlinkSync(inputRoot, sentinel)
  await expect(generate(pair)).rejects.toThrow('Unsafe')
  rmSync(sentinel)
  writeFileSync(join(outputRoot, files[1]), 'edit')
  await expect(generate(pair)).rejects.toThrow('modified')
  expect(bytes()).toEqual([clean[0], Buffer.from('edit')])
  for (const target of [inputRoot, work, join(inputRoot, 'pages'), 'relative'])
    await expect(generate({ ...pair, outputRoot: target })).rejects.toThrow()
  expect(readFileSync(evidence)).toEqual(original)
}, 360000)

it('rejects undeclared scripts and styles in an images-only build', () => {
  const project = join(work, 'images-stage')
  cpSync('src/generation', join(project, 'src/generation'), { recursive: true })
  symlinkSync(resolve('src/validation'), join(project, 'src/validation'), 'dir')
  mkdirSync(join(project, 'scripts'))
  cpSync('scripts/generate.ts', join(project, 'scripts/generate.ts'))
  writeFileSync(join(project, 'scripts/coverage-stage.json'), '{"stage":"images"}')
  writeFileSync(join(project, 'src/generation/images.ts'), `
    import { mkdirSync, writeFileSync } from 'node:fs'
    export function copyImages() {
      mkdirSync('pages/assets/images', { recursive: true })
      const images = [1,2,3,4,5].map(n => 'assets/images/' + n + '.png')
      for (const file of [...images, 'assets/extra.js', 'assets/extra.css']) writeFileSync('pages/' + file, 'stub')
      return images
    }
  `)
  const result = failure({ inputRoot: project, outputRoot: join(project, 'pages'), slugs: [], stage: 'images' }, project)
  expect(result.diagnostics.map(item => item.rule)).toEqual(['generation.unexpected', 'generation.unexpected'])
  expect(result.written).toEqual([1,2,3,4,5].map(n => 'assets/images/' + n + '.png'))
  expect(readdirSync(join(project, 'pages/assets'))).toEqual(['images'])
}, 30000)
