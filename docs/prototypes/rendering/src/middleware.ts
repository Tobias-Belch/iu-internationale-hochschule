import { defineMiddleware } from 'astro:middleware'
import { recordRenderFailure } from '../shared.ts'

export const onRequest = defineMiddleware(async ({ isPrerendered, params }, next) => {
  const slug = params.programme
  if (!isPrerendered || !slug) return next()

  try {
    return await next()
  } catch (error) {
    recordRenderFailure(slug, error)
    // An empty response tells the static builder to omit this route.
    return new Response(null, { status: 500 })
  }
})
