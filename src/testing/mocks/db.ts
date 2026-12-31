import { channelsSeed, planSeed } from './seed.ts'

function createDb() {
  return { channels: structuredClone(channelsSeed), plan: structuredClone(planSeed) }
}

export const db = createDb()

export function resetDb() {
  Object.assign(db, createDb())
}

export function countListeners() {
  return db.channels.filter(({ status }) => status !== 'stopped').length
}
