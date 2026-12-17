import { expect, it } from 'vitest'
import { parseRecord, type Bundle, type Claim, type Programme } from '../../src/data/schema.ts'

// Fictional values and wording only.
const statement = { text: 'Beispiel', claimIds: ['demo-claim-duration'] }
const months = {
  shape: 'options',
  qualifier: 'exact',
  unit: 'months',
  values: [24, 48],
} satisfies Claim['fact']
const semesters = {
  shape: 'single',
  qualifier: 'typical',
  unit: 'semesters',
  value: 5,
} satisfies Claim['fact']
const programme: Programme = {
  slug: 'demo',
  name: statement,
  degree: statement,
  intro: statement,
  overview: [statement],
  curriculum: [statement],
  careers: [statement],
  admission: [statement],
  contact: [statement],
  partial: false,
  assetIds: ['demo-image'],
  offerings: [
    {
      id: 'demo-dual',
      format: 'dual',
      duration: statement,
      tuition: statement,
      availability: statement,
      benefits: [],
      admissionAdditions: [],
    },
  ],
  claims: [
    {
      id: statement.claimIds[0],
      field: 'duration',
      offeringId: 'demo-dual',
      fact: months,
      evidenceIds: ['demo-evidence-duration'],
    },
  ],
}
function parseFact(fact: unknown) {
  return parseRecord('programme', { ...programme, claims: [{ ...programme.claims[0], fact }] })
}

it('keeps discrete alternatives, typical semesters and continuous intervals distinct', () => {
  for (const fact of [
    months,
    semesters,
    { shape: 'range', unit: 'months', qualifier: 'approximate', lower: 12, upper: 25 },
  ]) {
    expect(parseFact(fact).claims[0].fact).toEqual(fact)
  }
  for (const qualifier of ['minimum', 'maximum', 'exact', 'approximate']) {
    expect(parseFact({ ...semesters, qualifier }).slug).toBe('demo')
  }
})

it('rejects missing, mixed and incompatible quantitative fields', () => {
  const range = { shape: 'range', unit: 'months', lower: 24, upper: 36 }
  for (const fact of [
    { ...months, qualifier: undefined },
    { ...semesters, qualifier: 'rough' },
    { ...months, unit: undefined },
    { ...months, unit: 'eur' },
    { ...months, values: [24, 24] },
    { ...months, values: [24] },
    { ...months, qualifier: 'minimum' },
    { ...semesters, value: '5' },
    { ...range, qualifier: 'maximum' },
    { ...range, qualifier: 'exact', upper: 12 },
    { ...range, qualifier: 'exact', values: [24, 36] },
  ])
    expect(() => parseFact(fact)).toThrow(/programme.schema.json.*\/claims\/0\/fact/)
})

it('requires stable offering IDs, supported formats and evidence references', () => {
  for (const patch of [
    { slug: 'Bad ID' },
    { intro: { text: 'Test', claimIds: [] } },
    { extra: true },
    { claims: [{ ...programme.claims[0], evidenceIds: [] }] },
    { offerings: [{ ...programme.offerings[0], format: 'unknown' }] },
    { offerings: [{ ...programme.offerings[0], id: 'demo-virtual' }] },
  ])
    expect(() => parseRecord('programme', { ...programme, ...patch })).toThrow()
})

it('parses all catalogue records and separate snapshots offline', () => {
  const url = 'https://example.invalid/demo'
  const audit = {
    sourceId: 'demo-source',
    url,
    retrievedAt: '2026-03-01',
    snapshotPath: 'data/sources/snapshots/demo/demo-source.json',
  }
  const destination = {
    id: 'demo-destination-apply',
    purpose: 'application',
    url,
    expectedProgramme: 'demo',
    expectedFormat: 'dual',
    verification: {
      date: audit.retrievedAt,
      status: 200,
      redirects: [],
      finalUrl: url,
      fragment: 'none',
      observedPurpose: 'application',
      observedProgramme: 'demo',
      observedFormat: 'dual',
      result: 'verified',
      evidence: 'Test',
    },
  }
  const bundle: Bundle = {
    programme: parseRecord('programme', programme),
    destinations: parseRecord('destination', [destination]),
    sources: parseRecord('source', [{ id: audit.sourceId, programme: 'demo', url }]),
    snapshots: [
      parseRecord('snapshot', {
        ...audit,
        passages: [{ location: 'test', kind: 'paragraph', text: 'Test' }],
      }),
    ],
    evidence: parseRecord('evidence', [
      { ...audit, id: 'demo-evidence-duration', location: 'test', excerpt: 'Test' },
    ]),
    assets: parseRecord('asset', [
      {
        id: 'demo-image',
        path: 'data/assets/images/demo.svg',
        origin: 'Test',
        creatorOrMethod: 'Test',
        rights: 'Test',
        attribution: 'Test',
        relevance: 'Test',
        intendedUse: 'Test',
        alt: '',
        claimIds: [],
      },
    ]),
  }
  expect(bundle.snapshots[0].sourceId).toBe(bundle.sources[0].id)
  expect(() => parseRecord('asset', [{ ...bundle.assets[0], rights: '' }])).toThrow(/\/0\/rights/)
  expect(() =>
    parseRecord('evidence', [{ ...bundle.evidence[0], retrievedAt: '2026-02-30' }]),
  ).toThrow(/\/0\/retrievedAt/)
  expect(() =>
    parseRecord('source', [{ ...bundle.sources[0], url: 'javascript:void(0)' }]),
  ).toThrow(/\/0\/url/)
  expect(() => parseRecord('destination', [{ ...destination, expectedFormat: undefined }])).toThrow(
    /expectedFormat/,
  )
  expect(() => parseRecord('destination', [{ ...destination, verification: {} }])).toThrow(
    /verification/,
  )
})
