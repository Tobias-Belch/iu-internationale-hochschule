import { once } from 'node:events'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test, vi } from 'vitest'
import type { Destination } from '../../src/data/schema.ts'
import { verifyDestinations } from '../../src/refresh/destinations.ts'

test('records dated browser observations and isolates failures without submitting', async () => {
  const root = await mkdtemp(join(tmpdir(), 'proposals-'))
  const requests: string[] = []
  const server = createServer(({ method, url }, response) => {
    requests.push(method + ' ' + url)
    response.setHeader('content-type', 'text/html')
    if (url === '/start' || url === '/private') {
      response.writeHead(302, { location: url === '/start' ? '/apply' : '/apply?session=secret' })
      return response.end()
    }
    if (url === '/missing') response.statusCode = 404
    const heading = url === '/advice' ? 'Studienberatung' : url === '/brochure' ? 'Infomaterial'
      : url === '/source' ? 'Bachelor' : 'Bewerbung'
    const attributes = url === '/owner' ? 'form="other"' : ''
    const disabled = url === '/disabled' ? 'disabled' : ''
    const group = url === '/group' ? 'disabled' : ''
    const duplicate = url === '/duplicate' ? '<input type="hidden" name="programme" value="psychologie">' : ''
    response.end(`<h1 id="top">${heading}</h1>
      <form method="post"><select name="programme" ${attributes}><optgroup label="Choice" ${group}><option selected ${disabled}>${url === '/wrong' ? 'psychologie' : 'bwl'}</option></optgroup></select>${duplicate}
      <select name="format"><option selected>${url === '/lost' ? '' : 'dual'}</option><option>virtual</option></select></form><form hidden id="other"></form>
      <script>document.forms[0].submit()</script>`)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('Expected local TCP server')
  const get = globalThis.fetch
  vi.stubGlobal('fetch', (url: URL, init: RequestInit) =>
    get('http://127.0.0.1:' + address.port + url.pathname, init))
  try {
    const targets = ['start#top', 'apply#absent', 'wrong', 'lost', 'missing', 'private',
      'apply?token=secret', 'disabled', 'group', 'owner', 'duplicate', 'source', 'brochure', 'advice'].map((path, i): Destination => ({
      id: 'bwl-destination-' + i, url: 'https://www.iu.de/' + path,
      ...(['source', 'brochure', 'advice'].includes(path)
        ? { purpose: path as 'source' | 'brochure' | 'advice' }
        : { purpose: 'application', expectedProgramme: 'bwl', expectedFormat: 'dual' }),
    }))
    const { destinations, diagnostics } = await verifyDestinations(targets, root)
    expect(diagnostics).toHaveLength(10)
    const saved = await readFile(join(root, 'destinations.json'), 'utf8')
    expect(JSON.parse(saved)).toEqual(destinations)
    expect(saved + JSON.stringify(diagnostics)).not.toContain('secret')
    const finalUrl = 'https://www.iu.de/apply#top'
    expect(destinations.map(d => 'url' in d && d.verification)).toMatchObject([
      { date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), redirects: [finalUrl], finalUrl,
        fragment: 'present', status: 200, result: 'verified', observedPurpose: 'application',
        observedProgramme: 'bwl', observedFormat: 'dual' },
      { fragment: 'missing', result: 'failed' },
      { status: 200, observedProgramme: 'psychologie', result: 'failed' },
      { observedFormat: null, result: 'failed' },
      { status: 404, result: 'failed' },
      { status: 302, result: 'inconclusive' },
      ...Array.from({ length: 4 }, () => ({ observedProgramme: null, result: 'failed' })),
      ...['source', 'brochure', 'advice'].map(observedPurpose => ({ result: 'verified', observedPurpose })),
    ])
    expect(requests).toHaveLength(14)
    expect(requests.every(request => request.startsWith('GET '))).toBe(true)
    await expect(verifyDestinations([], root)).rejects.toMatchObject({ code: 'EEXIST' })
  } finally {
    vi.unstubAllGlobals()
    server.close()
    await rm(root, { recursive: true })
  }
}, 60000)
