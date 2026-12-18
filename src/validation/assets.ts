import { realpath, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { Asset } from '../data/schema.ts'

export async function imageAvailable(root: string, asset: Asset) {
  // The schema restricts paths to simple filenames in data/assets/images.
  const path = resolve(root, asset.path)
  try {
    if (await realpath(path) !== path) return false
    const file = await stat(path)
    return file.isFile() && file.size > 0
  } catch {
    return false
  }
}
