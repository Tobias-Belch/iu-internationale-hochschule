import { cp, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { asset, enterRender, headScript, readBuildInput, recordRenderFailure, stylesheet } from './shared.ts'
import type { ValidProgramme } from './shared.ts'

function ProgrammePage({ programme, throwOn }: {
  programme: ValidProgramme
  throwOn: string[]
}) {
  enterRender(programme, throwOn)
  return (
    <html lang="de">
      <head>
        <meta charSet="utf-8" />
        <title>{programme.name}</title>
        <link rel="stylesheet" href={stylesheet} />
        <script dangerouslySetInnerHTML={{ __html: headScript }} />
      </head>
      <body>
        <main>
          <h1>{programme.name}</h1>
          <p>{programme.summary}</p>
          <section aria-labelledby="evidence">
            <h2 id="evidence">Nachweis</h2>
            <p>{programme.evidence}</p>
          </section>
          <p><a href={asset}>Lesehinweis (Textdatei)</a></p>
        </main>
      </body>
    </html>
  )
}

const { programmes, throwOn } = readBuildInput()
await cp('public', 'dist', { recursive: true })

for (const programme of programmes) {
  let markup: string
  try {
    markup = renderToStaticMarkup(<ProgrammePage programme={programme} throwOn={throwOn} />)
  } catch (error) {
    recordRenderFailure(programme.slug, error)
    continue
  }
  const directory = join('dist', programme.slug)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), '<!doctype html>' + markup)
}
