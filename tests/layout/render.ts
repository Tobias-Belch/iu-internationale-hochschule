import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';

const root = resolve(import.meta.dirname, '../..');
const layout = 'src/layouts/Programme.astro';

// The layout owns head and end. Forward all other trusted markup to the component.
export async function renderFixture(
  component: string,
  props: Record<string, unknown>,
  slots: Record<string, string> = {},
): Promise<string> {
  const file = resolve(root, component);
  if (!/^(src|tests)\/(?:[\w-]+\/)*[\w.-]+\.astro$/.test(component)
      || await realpath(file) !== file) {
    throw new Error('Expected a repository-relative Astro component without symlinks');
  }

  const children = Object.keys(slots).map(name => {
    if (!/^[\w-]+$/.test(name)) throw new Error('Invalid slot name');
    if (name === 'head' || name === 'end') return '';
    const attribute = name === 'default' ? '' : ' slot="' + name + '"';
    return '<Fragment' + attribute + ' set:html={slots["' + name + '"]} />';
  }).join('');

  const direct = component === layout;
  const route = `---
import Programme from '../../../${layout}';
${direct ? '' : "import Subject from '../../../" + component + "';"}
import { props, slots } from '../input.json';
---
<Programme {...${direct ? 'props' : "{title: 'Vorschau'}"}}>
  <Fragment slot="head" set:html={slots.head} />
  ${direct ? children : '<Subject {...props}>' + children + '</Subject>'}
  <Fragment slot="end" set:html={slots.end} />
</Programme>`;

  // A separate project keeps the route, cache and generated files out of the submission.
  const project = await mkdtemp(join(root, '.preview-'));
  try {
    const pages = join(project, 'src/pages');
    await mkdir(pages, { recursive: true });
    await writeFile(join(project, 'src/input.json'), JSON.stringify({ props, slots }));
    await writeFile(join(pages, 'index.astro'), route);
    await writeFile(join(project, 'astro.config.mjs'),
      "export default { build: { inlineStylesheets: 'always' } };");
    await promisify(execFile)(process.execPath, [join(root, 'node_modules/astro/bin/astro.mjs'), 'build'], {
      cwd: project,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    });
    return await readFile(join(project, 'dist/index.html'), 'utf8');
  } finally {
    await rm(project, { recursive: true, force: true });
  }
}
