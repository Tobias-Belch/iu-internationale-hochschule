import { defineMiddleware } from 'astro:middleware'
import { appendFileSync } from 'node:fs'

export const onRequest = defineMiddleware(async ({ params }, next) => {
  try {
    return await next()
  } catch (error) {
    const log = process.env.IU_GENERATION_ERRORS
    if (!log || !params.programme) throw error
    // Record identifiers only. Astro can finish successfully after skipping this route.
    appendFileSync(log, JSON.stringify(params.programme) + '\n')
    return new Response(null, { status: 500 })
  }
})
