import { lstat, mkdir, rename, writeFile, mkdtemp, rm } from 'node:fs/promises'
import { join, resolve, sep } from 'node:path'

type Context = string | null

/** Producers supply public identifiers and authored reasons, never raw form or request data. */
export type Diagnostic = {
  severity: 'error' | 'warning' | 'review-required'
  stage: string
  rule: string
  programme: Context
  offering: Context
  hierarchy: Context
  viewport: number | null
  entry: { intent: Context, format: Context, section: Context } | null
  state: Context
  field: Context
  element: Context
  reason: string
}

export type CheckResult = {
  id: string
  status: 'passed' | 'failed' | 'blocked' | 'pending'
  diagnostics: Diagnostic[]
  expected: number
  observed: number
  failed?: number
  blocked?: number
  missing?: number
  /** Provide the distinct observed variant count once per programme, independently of case counts. */
  programme?: string
  variants?: number
}

function clean(value: string) {
  const text = value.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').trim()
  const inspected = text
    .replace(/\?(?:intent=(?:explore|apply)|format=(?:dual|virtual))(?:&(?:intent=(?:explore|apply)|format=(?:dual|virtual)))*(?=$|[\s"'#<>\]])/g, '')
    .replace(/\[name=(["']?)(?:email|name|phone|programme|format)\1\]/g, '')
  if (/@|%40|\?.*?=|(?:\d[ ().+-]*){7}|\b(?:name|email|phone|address|token|password|value)\s*["']?\s*[:=]/i.test(inspected)) {
    return '[redacted]'
  }
  return text.replaceAll("::", ": :").replaceAll("##[", "# #[")
}

function context(value: Context) {
  return value === null ? null : clean(value)
}

function diagnostic(d: Diagnostic): Diagnostic {
  const { entry, viewport, severity } = d
  if (!['warning', 'error', 'review-required'].includes(severity)
    || (viewport !== null && (!Number.isSafeInteger(viewport) || viewport < 1))
    || ![d.stage, d.rule, d.reason].every(value => clean(value))) {
    throw new Error('Invalid diagnostic')
  }
  return {
    severity, stage: clean(d.stage), rule: clean(d.rule),
    programme: context(d.programme), hierarchy: context(d.hierarchy), offering: context(d.offering),
    viewport, state: context(d.state), field: context(d.field), element: context(d.element),
    entry: entry && {
      intent: context(entry.intent), format: context(entry.format), section: context(entry.section),
    },
    reason: clean(d.reason),
  }
}

function compare(a: string, b: string) {
  return a < b ? -1 : a > b ? 1 : 0
}

function order(a: Diagnostic, b: Diagnostic) {
  return compare(a.programme ?? '', b.programme ?? '')
    || compare(a.hierarchy ?? '', b.hierarchy ?? '')
    || compare(a.offering ?? '', b.offering ?? '')
    || (a.viewport ?? 0) - (b.viewport ?? 0)
    || compare(a.state ?? '', b.state ?? '')
    || compare(a.rule, b.rule)
    || compare(a.field ?? a.element ?? '', b.field ?? b.element ?? '')
    || compare(JSON.stringify(a), JSON.stringify(b))
}

function result(check: CheckResult) {
  const { status, expected, observed, failed = 0, variants } = check
  const gap = status === 'pending' ? 0 : Math.max(0, expected - observed)
  const blocked = check.blocked ?? (status === 'blocked' ? gap : 0)
  const missing = check.missing ?? Math.max(0, gap - blocked)
  const diagnostics = check.diagnostics.map(diagnostic).sort(order)
  const invalid = [expected, observed, failed, blocked, missing, variants ?? 0]
    .some(n => !Number.isSafeInteger(n) || n < 0)
  if (invalid || !clean(check.id) || !['passed', 'failed', 'blocked', 'pending'].includes(status)) {
    throw new Error('Invalid check result')
  }
  const failure = failed || blocked || missing || (status !== 'pending' && observed !== expected)
    || diagnostics.some(d => d.severity === 'error')
  return {
    id: clean(check.id), programme: context(check.programme ?? null), variants,
    status: failure && status !== 'blocked' ? 'failed' : status,
    expected, observed, failed, blocked, missing, diagnostics,
  }
}

// Check each component before creating descendants. Publish by rename to avoid writing
// through pre-existing links. Callers give each run its own disposable directory.
async function publish(root: string, json: string, markdown: string) {
  const parts = resolve(root).split(sep)
  if (parts.includes('pages')) throw new Error('Reports cannot be published inside pages')
  let path: string = sep
  for (const part of parts.filter(Boolean)) {
    path = join(path, part)
    await mkdir(path, { recursive: true })
    if (!(await lstat(path)).isDirectory()) throw new Error('Unsafe report directory')
  }
  const temporary = await mkdtemp(join(path, '.report-'))
  try {
    for (const [file, contents] of [['report.md', markdown], ['report.json', json]]) {
      await writeFile(join(temporary, file), contents)
      await rename(join(temporary, file), join(path, file))
    }
  } finally {
    await rm(temporary, { recursive: true })
  }
}

export async function report(results: CheckResult[], reportRoot: string) {
  const checks = results.map(result).sort((a, b) =>
    compare(a.id, b.id) || compare(JSON.stringify(a), JSON.stringify(b)))
  const totals = { error: 0, warning: 0, 'review-required': 0 }
  const lines: string[] = []
  for (const check of checks) {
    const { id, programme, variants, status, expected, observed, failed, blocked, missing } = check
    const scope = [id, programme, variants === undefined ? null : variants + ' variants'].filter(Boolean)
    lines.push(scope.join(' / ') + ' — ' + status +
      ' | expected ' + expected + ', observed ' + observed +
      ', failed ' + failed + ', blocked ' + blocked + ', missing ' + missing)
    for (const { severity, stage, rule, reason, entry, ...details } of check.diagnostics) {
      totals[severity]++
      const location = Object.entries({ ...details, ...entry })
        .filter(([, value]) => value !== null).map(([key, value]) => key + '=' + value)
      lines.push('  ' + [severity, stage, rule, ...location, reason].join(' '))
    }
  }
  const exitCode: 0 | 1 = !checks.length || checks.some(c => ['failed', 'blocked'].includes(c.status)) ? 1 : 0
  const reviewRequired = totals['review-required'] > 0
  lines.push('Errors ' + totals.error + ', warnings ' + totals.warning +
    ', review-required ' + totals['review-required'] + ', exit ' + exitCode)
  const summary = lines.join('\n')
  const json = JSON.stringify({ checks, totals, reviewRequired, exitCode }, null, 2) + '\n'
  const markdown = '# Check results\n\n' + lines.map(line => '    ' + line).join('\n') + '\n'
  await publish(reportRoot, json, markdown)
  console.log(summary)
  return { exitCode, reviewRequired, summary }
}
