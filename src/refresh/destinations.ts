import { mkdir, realpath, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, resolve, sep } from 'node:path'
import { chromium, type Browser } from 'playwright'
import { parseRecord, type Destination, type Verification } from '../data/schema.ts'
import type { Diagnostic } from '../diagnostics/index.ts'
import { inspect } from './browser.ts'

type External = Exclude<Destination, { purpose: 'related' }>

// Accept public editorial slugs only. Never retain arbitrary query or redirect data.
function publicUrl(input: string, base?: URL) {
  const url = new URL(input, base)
  if ((!base && input !== url.href) || url.protocol !== 'https:' || !/^(www\.|apply\.|bewerbung\.)?iu\.de$/.test(url.host)
    || url.username || url.password || url.search ||
    !/^\/(?:[a-z-]+\/)*[a-z-]*(?:#[a-zA-Z_-]+)?$/.test(url.pathname + url.hash)
    || /session|token|password|auth/i.test(url.pathname + url.hash)) throw Error('Unsupported URL')
  if (base && !input.includes('#')) url.hash = base.hash
  return url
}

async function check(target: External, browser: Browser, url: URL, record: Verification) {
  for (;;) {
    record.finalUrl = null
    record.status = null
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) })
    record.finalUrl = url.href
    record.status = response.status
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      await response.body?.cancel()
      const location = response.headers.get('location')
      if (!location || record.redirects.length >= 10) return 'Missing redirect location or redirect limit reached'
      url = publicUrl(location, url)
      record.redirects.push(url.href)
      continue
    }
    if (!response.ok || !/^text\/html\b/i.test(response.headers.get('content-type') ?? '')) {
      await response.body?.cancel()
      return 'Expected a successful HTML response'
    }
    Object.assign(record, await inspect(browser, await response.text(), url, target.purpose === 'source'))
    if (record.fragment === 'missing') return 'Fragment absent from the final document'
    if (record.observedPurpose !== target.purpose) return 'Heading or form did not establish intended purpose'
    if (target.expectedProgramme && target.expectedProgramme !== record.observedProgramme)
      return 'Selected programme absent or different'
    if (target.expectedFormat && target.expectedFormat !== record.observedFormat)
      return 'Selected study format absent or different'
    record.result = 'verified'
    return target.purpose === 'application'
      ? 'Chromium found an application form with matching programme and format selections'
      : 'Chromium found a visible heading or section for the public document'
  }
}

export async function verifyDestinations(targets: Destination[], proposalRoot: string) {
  const reviewed = fileURLToPath(new URL('../../data/', import.meta.url))
  if ((resolve(proposalRoot) + sep).startsWith(reviewed)) throw Error('Use a separate proposal directory')
  await mkdir(proposalRoot, { recursive: true })
  const destinations: Destination[] = []
  const diagnostics: Diagnostic[] = []
  function report(field: string, reason: string, programme?: string) {
    diagnostics.push({ severity: 'error', stage: 'refresh', rule: 'destination.unverified',
      programme: programme ?? null, offering: null, hierarchy: null, viewport: null,
      entry: null, state: null, field, element: null, reason })
  }

  let browser: Browser | undefined
  try {
    for (const [index, target] of targets.entries()) {
      try {
        parseRecord('destination', [target])
      } catch {
        report('destinations/' + index, 'Malformed destination omitted')
        continue
      }
      if (target.purpose === 'related') {
        destinations.push(target)
        continue
      }
      let url: URL
      try {
        url = publicUrl(target.url)
      } catch {
        report(target.id, 'Unsupported public destination omitted', target.expectedProgramme)
        continue
      }
      const verification: Verification = {
        date: new Date().toISOString().slice(0, 10), redirects: [], status: null, finalUrl: null,
        fragment: 'unknown', observedPurpose: null, observedProgramme: null, observedFormat: null,
        result: 'failed', evidence: 'Public request, redirect or browser inspection unavailable',
      }
      try {
        browser ??= await chromium.launch()
        verification.evidence = await check(target, browser, url, verification)
      } catch {
        // Network and browser errors may include confidential redirect details.
        verification.result = 'inconclusive'
      }
      if (verification.result !== 'verified') report(target.id, verification.evidence, target.expectedProgramme)
      destinations.push({ ...target, verification })
    }
  } finally {
    await browser?.close()
  }
  parseRecord('destination', destinations)
  const directory = await realpath(proposalRoot)
  if (directory + sep !== resolve(proposalRoot) + sep) throw Error('Use a physical proposal directory')
  await writeFile(join(directory, 'destinations.json'), JSON.stringify(destinations, null, 2) + '\n',
    { flag: 'wx' })
  return { destinations, diagnostics }
}
