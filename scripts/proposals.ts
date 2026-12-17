import { resolve } from 'node:path'
import { validateContent } from '../src/validation/content.ts'

const [rootFlag, root, pagesFlag, ...pages] = process.argv.slice(2)
if (rootFlag !== '--root' || !root || pagesFlag !== '--pages' || !pages.length ||
    pages.some(page => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(page))) {
  console.error('Usage: node scripts/proposals.ts --root <directory> --pages <slug> ...')
  process.exitCode = 1
} else {
  for (const slug of pages) {
    const { bundle, diagnostics } = await validateContent(resolve(root), slug)
    console.log(JSON.stringify({ slug, eligible: !!bundle, diagnostics }))
    if (!bundle) process.exitCode = 1
  }
}
