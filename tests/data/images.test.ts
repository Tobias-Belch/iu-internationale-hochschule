import { cp, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import catalogue from '../../data/assets/catalogue.json' with { type: 'json' }
import { parseRecord } from '../../src/data/schema.ts'
import { imageAvailable } from '../../src/validation/assets.ts'
import { validateContent } from '../../src/validation/content.ts'
import { writeFixtures } from '../fixtures/index.ts'

const slugs = ['bwl', 'psychologie', 'soziale-arbeit', 'gesundheitsmanagement', 'wirtschaftspsychologie']

it('provides one local illustration with an alternative for each programme', async () => {
  const assets = parseRecord('asset', catalogue)
  expect(assets).toHaveLength(slugs.length)
  expect(await readdir('data/assets/images')).toEqual(slugs.map(slug => slug + '.svg').sort())
  for (const slug of slugs) {
    const asset = assets.find(item => item.id === slug + '-illustration')!
    expect(asset.path).toBe('data/assets/images/' + slug + '.svg')
    expect(asset.alt.trim()).not.toBe('')
    expect(await imageAvailable(process.cwd(), asset)).toBe(true)
  }
})

it('blocks a programme when its only illustration loses its rights record', async () => {
  const root = await mkdtemp(join(tmpdir(), 'illustrations-'))
  try {
    const [bwl] = await writeFixtures(root)
    await cp('data/assets', join(root, 'data/assets'), { recursive: true })
    const id = 'bwl-illustration'
    const programme = { ...bwl.programme, assetIds: [id] }
    await writeFile(join(root, 'data/programmes/bwl/programme.json'), JSON.stringify(programme))
    expect((await validateContent(root, 'bwl')).bundle?.programme.assetIds).toEqual([id])

    const proposal = catalogue.map(asset => asset.id === id ? { ...asset, rights: undefined } : asset)
    await writeFile(join(root, 'data/assets/catalogue.json'), JSON.stringify(proposal))
    const result = await validateContent(root, 'bwl')
    expect(result.bundle).toBeNull()
    expect(result.diagnostics).toContainEqual(expect.objectContaining({ rule: 'content.image', severity: 'error' }))
  } finally {
    await rm(root, { recursive: true })
  }
})
