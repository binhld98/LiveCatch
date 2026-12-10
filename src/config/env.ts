import { z } from 'zod'

const envSchema = z.object({
  API_URL: z.string(),
  ENABLE_API_MOCKING: z.enum(['true', 'false']).default('false'),
})

const PREFIX = 'VITE_APP_'

function readEnv() {
  const variables = Object.fromEntries(
    Object.entries(import.meta.env)
      .filter(([name]) => name.startsWith(PREFIX))
      .map(([name, value]) => [name.slice(PREFIX.length), value]),
  )
  const result = envSchema.safeParse(variables)
  if (!result.success) {
    throw new Error(`Invalid ${PREFIX}* variables in .env:\n${z.prettifyError(result.error)}`)
  }
  return result.data
}

export const env = readEnv()
