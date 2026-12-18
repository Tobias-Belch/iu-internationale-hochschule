import type { Claim, Evidence, Source } from '../data/schema.ts';

export interface Citations {
  claims: Claim[];
  evidence: Evidence[];
  sources: Source[];
}

// Number the full set once per ordering, independently of the visible variant.
export function references({ claims, evidence, sources }: Citations) {
  const ids = [...new Set(claims.flatMap(claim => claim.evidenceIds))].sort();
  return ids.map((id, index) => {
    const record = evidence.find(item => item.id === id);
    if (!record || !sources.some(source =>
      source.id === record.sourceId && source.url === record.url)) {
      throw new Error('Unresolved evidence: ' + id);
    }
    return { id, number: index + 1, url: record.url, location: record.location };
  });
}
