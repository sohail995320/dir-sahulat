import Dexie from 'dexie'

export const db = new Dexie('dir-sahulat')
db.version(1).stores({
  checklists: 'guideId',          // { guideId, ticks: {docIndex: true} }
  drafts: 'id, updatedAt',        // { id, type, fields, updatedAt, synced }
  statusCache: 'id',              // last-known live place statuses
})
