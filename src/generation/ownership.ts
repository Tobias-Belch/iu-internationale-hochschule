import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import type { Selection } from './index.ts'

export const programmes = ['bwl', 'psychologie', 'soziale-arbeit', 'gesundheitsmanagement', 'wirtschaftspsychologie']
export const stages = { images: 0, pilot: 2, submission: 5 }
const hash = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')
const inside = (parent: string, child: string) => child === parent || child.startsWith(parent + sep)

export function inventory(root: string, dir = '', allowEmpty = false): string[] {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) {
      const children = inventory(root, path, allowEmpty)
      if (!children.length && !allowEmpty) throw Error('Unowned empty directory')
      return children
    }
    if (!entry.isFile() || lstatSync(join(root, path)).nlink !== 1) throw Error('Unsafe output entry')
    return [path]
  }).sort()
}

export function prepare({ inputRoot, outputRoot, slugs, stage, throwFor }: Selection) {
  const fixture = stage === 'fixtures'
  const project = resolve(import.meta.dirname, '../..')
  if (!lstatSync(inputRoot).isDirectory() || realpathSync(inputRoot) !== inputRoot || resolve(inputRoot) !== inputRoot ||
      resolve(outputRoot) !== outputRoot || realpathSync(dirname(outputRoot)) !== dirname(outputRoot) ||
      inside(outputRoot, inputRoot) || process.cwd() !== project) throw Error('Unsafe roots')
  if (fixture) {
    if (!inside(tmpdir(), outputRoot) || outputRoot === tmpdir() || inside(project, outputRoot) || inside(outputRoot, project) ||
        inside(inputRoot, outputRoot) || !slugs.length || new Set(slugs).size !== slugs.length ||
        slugs.some(slug => typeof slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) ||
        (throwFor && [throwFor].flat().some(slug => !slugs.includes(slug)))) throw Error('Invalid fixture selection')
  } else {
    const coverage = JSON.parse(readFileSync('scripts/coverage-stage.json', 'utf8'))
    if (inputRoot !== project || outputRoot !== join(project, 'pages') || throwFor ||
        !Object.hasOwn(stages, stage) || coverage.stage !== stage || Object.keys(coverage).length !== 1 ||
        JSON.stringify(slugs) !== JSON.stringify(programmes.slice(0, stages[stage]))) throw Error('Invalid stage')
  }

  const stat = lstatSync(outputRoot, { throwIfNoEntry: false })
  if (stat && !stat.isDirectory()) throw Error('Unsafe target')
  const receipt = resolve('node_modules/.generated', hash(outputRoot) + '.json')
  mkdirSync(dirname(receipt), { recursive: true })
  const record = lstatSync(receipt, { throwIfNoEntry: false })
  if (realpathSync(dirname(receipt)) !== dirname(receipt) ||
      (record && (!record.isFile() || record.nlink !== 1))) throw Error('Unsafe receipt')
  const previous = record
    ? JSON.parse(readFileSync(receipt, 'utf8')) : {}
  const digest = (file: string) => hash(readFileSync(join(outputRoot, file)))
  const files = stat ? inventory(outputRoot) : []
  for (const file of files) {
    if (previous[file] === digest(file)) continue
    // A clean checkout has no local receipt. Only accept deployable bytes in HEAD.
    if (fixture || !(programmes.some(slug => file === slug + '/index.html') ||
        /^assets\/[\w./-]+\.(?:css|js|webp|png|jpe?g|avif|svg)$/.test(file)) ||
        hash(execFileSync('git', ['show', 'HEAD:pages/' + file], { maxBuffer: 32 << 20 })) !== digest(file))
      throw Error('Unowned or modified output')
  }
  if (stat && files.length) rmSync(outputRoot, { recursive: true })
  mkdirSync(outputRoot, { recursive: true })
  return (written: string[]) => {
    writeFileSync(receipt, JSON.stringify(Object.fromEntries(written.map(file => [file, digest(file)]))))
  }
}
