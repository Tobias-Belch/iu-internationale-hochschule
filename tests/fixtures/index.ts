import { lstat, mkdir, readdir, realpath, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join, resolve } from 'node:path'
import type { Bundle, Claim, Format, Offering, Statement } from '../../src/data/schema.ts'

export { expectedEntries } from './entries.ts'

// Entirely fictional, including rights, quotations and verification outcomes.
export function makeBundle(slug: 'bwl' | 'psychologie'): Bundle {
  const business = slug === 'bwl'
  const other = business ? 'psychologie' : 'bwl'
  const base = `https://example.invalid/${slug}`
  const date = '2025-03-04'
  const claims: Claim[] = []
  const evidence: Bundle['evidence'] = []
  const snapshots: Bundle['snapshots'] = []
  const sources: Bundle['sources'] = []
  const destinations: Bundle['destinations'] = []

  function verified(purpose: 'source' | 'application' | 'information', url: string, format?: Format) {
    const id = `${slug}-destination-${purpose}-${format ?? 'general'}`
    destinations.push({
      id, purpose, url, expectedProgramme: slug, ...(format && { expectedFormat: format }),
      verification: {
        date, status: 200, redirects: [], finalUrl: url, fragment: 'none',
        observedPurpose: purpose, observedProgramme: slug, observedFormat: format ?? null,
        result: 'verified', evidence: `Fiktive Prüfung: ${purpose} für ${slug} (${format ?? 'allgemein'}) bestätigt.`,
      },
    })
    return id
  }

  function statements(format?: Format) {
    const sourceId = `${slug}-source-${format ?? 'general'}`
    const url = `${base}/source/${format ?? 'general'}`
    sources.push({ id: sourceId, programme: slug, url, ...(format && { format }) })
    verified('source', url, format)
    const reference = {
      sourceId, url, retrievedAt: date,
      snapshotPath: `data/sources/snapshots/${slug}/${sourceId}.json`,
    }
    const passages: Bundle['snapshots'][number]['passages'] = []
    snapshots.push({ ...reference, passages })
    return (field: string, text: string, fact: Claim['fact'] = { shape: 'text', value: text }): Statement => {
      const key = format ? `${format}-${field}` : field
      const id = `${slug}-claim-${key}`
      const evidenceId = `${slug}-evidence-${key}`
      claims.push({ id, field, fact, evidenceIds: [evidenceId], ...(format && { offeringId: `${slug}-${format}` }) })
      evidence.push({ id: evidenceId, ...reference, location: key, excerpt: text })
      passages.push({ location: key, kind: 'paragraph', text })
      return { text, claimIds: [id] }
    }
  }

  function offering(format: Format): Offering {
    const say = statements(format)
    const dual = format === 'dual'
    return {
      id: `${slug}-${format}`, format,
      duration: say('duration', 'In der Regel sechs Semester.', {
        shape: 'single', unit: 'semesters', qualifier: 'typical', value: 6,
      }),
      tuition: dual ? say('tuition', 'Dein Praxispartner zahlt die Studiengebühren.')
        : say('tuition', 'Du zahlst 300 Euro im Monat.', {
          shape: 'single', unit: 'eur-per-month', qualifier: 'exact', value: 300,
        }),
      benefits: [dual ? say('fees', 'Mit Praxisvertrag übernimmt Dein Praxispartner alle Studiengebühren.')
        : say('flexibility', 'Du teilst Dir Deine Lernzeit flexibel ein.')],
      availability: say('availability', dual ? 'Vor Ort nach Absprache mit dem Praxispartner.' : 'Online.'),
      admissionAdditions: dual ? [say('contract', 'Du brauchst einen Praxisvertrag.')] : [],
      applicationDestinationId: verified('application', `${base}/${format}`, format),
      informationDestinationId: verified('information', `${base}/details/${format}`, format),
    }
  }

  const say = statements()
  const assetId = `${slug}-asset-example`
  const destinationId = `${slug}-destination-related`
  destinations.push({ id: destinationId, purpose: 'related', programme: other,
    formats: business ? ['virtual'] : ['virtual', 'dual'] })
  const programme: Bundle['programme'] = {
    slug, partial: false, claims, assetIds: [assetId],
    name: say('name', business ? 'Betriebswirtschaftslehre (BWL)' : 'Psychologie'),
    degree: say('degree', business ? 'Bachelor of Arts' : 'Bachelor of Science'),
    intro: say('intro', 'Lerne diesen fiktiven Studiengang kennen.'),
    applyIntro: say('apply-intro', 'Prüfe vor Deiner Bewerbung im Beispiel die Voraussetzungen.'),
    exploreIntro: say('explore-intro', 'Entdecke die Inhalte dieses Beispielstudiums.'),
    overview: [say('overview', business
      ? 'Du untersuchst, wie Unternehmen Entscheidungen treffen. In einem Planspiel vergleichst Du die Kosten verschiedener Lieferwege und erklärst Deinem Team, wie sich längere Lieferzeiten auf die Lagerhaltung und die Zufriedenheit der Kundschaft auswirken.'
      : 'Du erforschst menschliches Verhalten.')],
    curriculum: [say('curriculum', business ? 'Du lernst Kostenrechnung und Marketing.' : 'Du lernst Versuchsplanung.')],
    careers: [say('careers', business ? 'Du kannst im Controlling arbeiten.' : 'Ein mögliches Berufsfeld ist die Marktforschung.')],
    admission: [say('admission', 'Du brauchst die allgemeine Hochschulreife.')],
    contact: [say('contact', 'Die Studienberatung hilft Dir bei Fragen zur Zulassung.')],
    related: [{ label: say('related', business ? 'Psychologie' : 'Betriebswirtschaftslehre (BWL)'), destinationId }],
    offerings: business ? [offering('virtual'), offering('dual')] : [offering('virtual')],
  }
  if (business) programme.faq = [say('faq', 'Was übst Du im Planspiel? Du vergleichst Lieferkosten.')]
  else programme.warning = say('warning', 'Mit diesem Abschluss kannst Du auch nach einem einschlägigen Masterstudium keine Approbation als Psychotherapeutin oder Psychotherapeut erhalten.')

  return {
    programme, evidence, sources, snapshots, destinations,
    assets: [{
      id: assetId, path: `data/assets/images/${slug}.svg`, origin: 'Synthetic fixture',
      creatorOrMethod: 'Inline SVG geometry', rights: 'Fictional permission for tests only',
      attribution: 'Fixture team', intendedUse: 'Hero', relevance: business ? 'Cost comparison' : 'Perception',
      alt: business ? 'Zwei unterschiedlich hohe Balken' : 'Zwei überlappende Kreise', claimIds: [],
    }],
  }
}

const images = {
  bwl: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120"><path fill="#146" d="M40 100V60h60v40zm100 0V20h60v80z"/></svg>',
  psychologie: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160"><circle cx="60" cy="55" r="44" fill="#146"/><circle cx="60" cy="105" r="44" fill="#0ab" opacity=".7"/></svg>',
}

export async function writeFixtures(inputRoot: string): Promise<Bundle[]> {
  const repository = resolve(import.meta.dirname, '../..')
  for (const tree of ['pages', 'data']) {
    const protectedRoot = join(repository, tree)
    if (resolve(inputRoot) === protectedRoot || resolve(inputRoot).startsWith(protectedRoot + '/'))
      throw new Error('Keep fixtures outside reviewed inputs and submitted pages')
  }
  if (!isAbsolute(inputRoot) || !(await lstat(inputRoot)).isDirectory()
    || await realpath(inputRoot) !== resolve(inputRoot) || (await readdir(inputRoot)).length) {
    throw new Error('Provide an empty temporary directory without symlinks')
  }
  async function save(path: string, value: unknown) {
    const file = join(inputRoot, path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, (typeof value === 'string' ? value : JSON.stringify(value, null, 2)) + '\n', { flag: 'wx' })
  }
  const bundles = []
  for (const slug of ['bwl', 'psychologie'] as const) {
    const bundle = makeBundle(slug)
    bundles.push(bundle)
    for (const name of ['programme', 'evidence', 'destinations'] as const)
      await save(`data/programmes/${slug}/${name}.json`, bundle[name])
    for (const snapshot of bundle.snapshots) await save(snapshot.snapshotPath, snapshot)
    await save(bundle.assets[0].path, images[slug])
  }
  await save('data/assets/catalogue.json', bundles.flatMap(bundle => bundle.assets))
  await save('data/sources/catalogue.json', bundles.flatMap(bundle => bundle.sources))
  return bundles
}
