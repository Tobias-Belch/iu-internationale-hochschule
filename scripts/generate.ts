import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { generate, type Selection } from '../src/generation/index.ts'
import { programmes, stages } from '../src/generation/ownership.ts'

export async function run(selection: Selection) {
  const result = await generate(selection)
  console.log(JSON.stringify(result))
  if (result.blocked.length || result.diagnostics.some(item => item.severity === 'error')) process.exitCode = 1
}

if (import.meta.main) {
  execFileSync(process.execPath, ['scripts/types.ts'])
  const stage: keyof typeof stages = JSON.parse(readFileSync('scripts/coverage-stage.json', 'utf8')).stage
  if (!Object.hasOwn(stages, stage)) throw Error('Integrated generation requires images, pilot or submission coverage.')
  const slugs = programmes.slice(0, stages[stage])
  await run({ inputRoot: resolve('.'), outputRoot: resolve('pages'), slugs, stage })
  if (stage !== 'submission') console.log('Incomplete submission:', programmes.slice(slugs.length).join(', '))
}
