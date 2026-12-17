import { appendFileSync, readFileSync } from 'node:fs'

export type Programme = {
  slug: string
  name: string
  summary: string
  evidence?: string
}

export type ValidProgramme = Programme & { evidence: string }
export const scenarios = ['clean', 'missing', 'first', 'second', 'both'] as const
export type Scenario = (typeof scenarios)[number]

const fixtures: readonly Programme[] = [
  {
    slug: 'bwl',
    name: 'BWL',
    summary: 'Betriebswirtschaft & Organisation.',
    evidence: 'Synthetischer Modulnachweis BWL-01.',
  },
  {
    slug: 'psychologie',
    name: 'Psychologie',
    summary: 'Wahrnehmung, Lernen & Verhalten.',
    evidence: 'Synthetischer Modulnachweis PSY-01.',
  },
]

export function prevalidate(scenario: Scenario) {
  const valid: ValidProgramme[] = []
  const errors: string[] = []

  for (const [index, fixture] of fixtures.entries()) {
    const evidence = scenario === 'missing' && index === 0
      ? undefined
      : fixture.evidence?.trim()

    if (!evidence) {
      errors.push(`${fixture.slug}: missing essential evidence`)
      continue
    }

    valid.push({ ...fixture, evidence })
  }

  return { valid, errors }
}

export const stylesheet = '/styles/programme.css'
export const asset = '/assets/lesehinweis.txt'
export const headScript = 'document.documentElement.dataset.headReady = "true";'

export type BuildInput = {
  programmes: ValidProgramme[]
  throwOn: string[]
}

export function readBuildInput(): BuildInput {
  const manifest = process.env.PROGRAMME_MANIFEST
  if (!manifest) throw new Error('Run npm run compare or npm run build to create the build manifest')
  return JSON.parse(readFileSync(manifest, 'utf8'))
}

export function enterRender(programme: ValidProgramme, throwOn: string[]) {
  console.log(`[render] ${programme.slug}`)
  if (throwOn.includes(programme.slug)) {
    throw new Error(`Deliberate render exception: ${programme.slug}`)
  }
}

export const publicFiles = {
  'styles/programme.css': `body {
  margin: 2rem auto;
  max-width: 42rem;
  padding-inline: 1rem;
  font: 1rem/1.5 system-ui, sans-serif;
}

section {
  border-inline-start: 0.25rem solid #385b68;
  padding-inline-start: 1rem;
}
`,
  'assets/lesehinweis.txt': `Lesehinweis zu BWL und Psychologie
Alle Angaben sind synthetische Beispiele.
`,
}

export function recordRenderFailure(slug: string, error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  const diagnostic = `[render-error] ${slug}: ${message}`
  console.error(diagnostic)
  appendFileSync(process.env.PROGRAMME_FAILURES!, diagnostic + '\n')
}
