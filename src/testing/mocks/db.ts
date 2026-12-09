import { channelsSeed, planSeed } from './seed.ts'

function createDb() {
  return { channels: structuredClone(channelsSeed), plan: structuredClone(planSeed) }
}

/** The fake back end's store, shared by every handler. Changed in place, unlike the seed it copies. */
export const db = createDb()

/** Puts the seed back, so each test starts from the same data. */
export function resetDb() {
  Object.assign(db, createDb())
}

/** Channels that are Listening or Recording. */
export function countListeners() {
  return db.channels.filter(({ status }) => status !== 'stopped').length
}
