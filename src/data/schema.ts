import { Ajv } from 'ajv'
import addFormats from 'ajv-formats'
import programme from '../../data/schemas/programme.schema.json' with { type: 'json' }
import evidence from '../../data/schemas/evidence.schema.json' with { type: 'json' }
import source from '../../data/schemas/source.schema.json' with { type: 'json' }
import destination from '../../data/schemas/destination.schema.json' with { type: 'json' }
import asset from '../../data/schemas/asset.schema.json' with { type: 'json' }
import type {
  Programme,
  Offering,
  Evidence,
  Source,
  Destination,
  Asset,
  Snapshot,
} from '../../node_modules/.generated/domain'

export type * from '../../node_modules/.generated/domain'
export type Slug = Programme['slug']
export type Format = Offering['format']
export type Bundle = {
  programme: Programme
  evidence: Evidence[]
  destinations: Destination[]
  sources: Source[]
  snapshots: Snapshot[]
  assets: Asset[]
}

type Records = {
  programme: Programme
  evidence: Evidence[]
  source: Source[]
  destination: Destination[]
  asset: Asset[]
  snapshot: Snapshot
}

const schemas = { programme, evidence, source, destination, asset }
const ajv = new Ajv({ ownProperties: true })
addFormats(ajv)
for (const schema of Object.values(schemas)) ajv.addSchema(schema)

export function parseRecord<K extends keyof Records>(name: K, value: unknown): Records[K] {
  const id = { ...schemas, snapshot: { $id: source.$id + '#/definitions/Snapshot' } }[name].$id
  const validate = ajv.getSchema<Records[K]>(id)
  if (!validate) throw new Error(`Missing schema ${id}`)
  if (!validate(value)) {
    const reasons = validate.errors?.map((error) => `"${error.instancePath}" ${error.message}`)
    throw new Error(`${id} ${reasons?.join(', ')}`)
  }
  if (name === 'programme') {
    const record = value as Programme
    record.offerings.forEach(({ id: offeringId, format }, index) => {
      if (offeringId !== `${record.slug}-${format}`) {
        throw new Error(`${id} "/offerings/${index}/id" must match slug and format`)
      }
    })
    record.claims.forEach(({ fact }, index) => {
      if (fact.shape === 'range' && fact.lower >= fact.upper) {
        throw new Error(`${id} "/claims/${index}/fact/upper" must exceed lower`)
      }
    })
  }
  return value as Records[K]
}
